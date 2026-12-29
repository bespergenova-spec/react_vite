// Редакция новостей: Durable Object, который ведёт запуск по одному шагу за будильник.
// У каждого будильника свой лимит обращений, поэтому запуск не обрывается и идёт без открытой вкладки.
import { DurableObject } from 'cloudflare:workers'
import type { Candidate, NewsFeed, NewsItem, NewsVariant, NewsVote, RunRecord, SourceReport, TextCheck } from '../../src/types/news.ts'
import type { AiBinding } from '../consultant.ts'
import { drawImage, sentences } from '../image.ts'
import { IMAGE_NEURONS, metered } from '../llm.ts'
import { NEWS_RULES } from '../rules.ts'
import { addDetails, judgeImages, JUDGES, review } from '../tournament.ts'
import { readArticle, readFeed, type FeedEntry } from './feeds.ts'
import { SOURCES } from './sources.ts'
import { checkText, CRITERIA, findDuplicates, illustrationPrompt, PICKS, rank, retell, vote, VOTERS } from './story.ts'

// Половина дневных бесплатных 10 000 нейронов.
const RUN_BUDGET = 5000
// Меньше этого на новость не бывает: текст, по 3 картинки в ветке и судьи.
const STORY_MIN = 1200
// Отложено на голосование судей по картинкам.
const JUDGE_RESERVE = 300
const PER_SOURCE = 5
const TEXT_ATTEMPTS = 3
const MIN_AI_VARIANTS = 2
const MAX_AI_VARIANTS = 4
const MAX_FAILS = 3
// Если шаг молчит дольше, запуск считается брошенным и можно начать новый.
const STALE_MS = 20 * 60_000
const BRANCHES = ['А', 'Б'] as const

interface Story {
  chosen: number
  phase: 'text' | 'images' | 'judge'
  spentBefore: number
  checks: TextCheck[]
  removed: string[]
  lines: string[]
  basePrompt: string
  starts: string[][]
  branch: number
  /** lines — из чего склеен промпт, next — строка для следующего варианта */
  variants: Array<NewsVariant & { lines: string[]; next: string }>
  stopped: NewsItem['path']['stopped']
  votes: NewsItem['path']['imageVotes']
}

interface Run {
  record: RunRecord
  stage: 'collect' | 'vote' | 'story' | 'done'
  updatedAt: number
  fails: number
  stories: number
  sources: SourceReport[]
  candidates: FeedEntry[]
  votes: NewsVote[]
  ranking: number[]
  next: number
  story?: Story
}

interface Seen {
  link: string
  title: string
}

const message = (error: unknown) => (error instanceof Error ? error.message : String(error)).slice(0, 200)
const imageKey = (id: string) => `image:${id}`

export class NewsDesk extends DurableObject<Env> {
  private get kv() {
    return this.ctx.storage
  }

  /** Запускает выпуск; false, если предыдущий ещё идёт. */
  async start(trigger: RunRecord['trigger'], stories = PICKS): Promise<boolean> {
    const current = await this.kv.get<Run>('run')
    if (current && current.stage !== 'done' && Date.now() - current.updatedAt < STALE_MS) return false
    const id = crypto.randomUUID()
    await this.kv.put<Run>('run', {
      record: { id, trigger, startedAt: new Date().toISOString(), found: 0, chosen: [], neurons: 0, notes: [] },
      stage: 'collect',
      updatedAt: Date.now(),
      fails: 0,
      stories: Math.min(PICKS, Math.max(1, stories)),
      sources: [],
      candidates: [],
      votes: [],
      ranking: [],
      next: 0,
    })
    await this.kv.setAlarm(Date.now())
    return true
  }

  async feed(): Promise<NewsFeed> {
    const [items, runs, run] = await Promise.all([
      this.kv.get<NewsFeed['items']>('items'),
      this.kv.get<RunRecord[]>('runs'),
      this.kv.get<Run>('run'),
    ])
    const active = run && run.stage !== 'done' && Date.now() - run.updatedAt < STALE_MS
    return { items: items ?? [], runs: runs ?? [], status: active ? this.describe(run) : '' }
  }

  async item(id: string): Promise<NewsItem | null> {
    return (await this.kv.get<NewsItem>(`item:${id}`)) ?? null
  }

  async image(id: string): Promise<ArrayBuffer | null> {
    return (await this.kv.get<ArrayBuffer>(imageKey(id))) ?? null
  }

  private describe(run: Run): string {
    if (run.stage === 'collect') return 'Собираю новости с сайтов'
    if (run.stage === 'vote') return 'Три модели выбирают новости'
    const number = `Новость ${run.record.chosen.filter(c => c.newsId).length + 1} из ${run.stories}`
    if (run.story?.phase === 'images') return `${number}: рисую картинки, вариант ${run.story.variants.length + 1}`
    if (run.story?.phase === 'judge') return `${number}: судьи выбирают картинку`
    return `${number}: пересказываю и проверяю`
  }

  async alarm(): Promise<void> {
    const run = await this.kv.get<Run>('run')
    if (!run || run.stage === 'done') return
    const ai = metered(this.env.AI as unknown as AiBinding, n => (run.record.neurons += n))
    try {
      if (run.stage === 'collect') await this.collect(run, ai)
      else if (run.stage === 'vote') await this.choose(run, ai)
      else await this.step(run, ai)
      run.fails = 0
    } catch (error) {
      console.error('news step failed', run.stage, run.story?.phase, error)
      run.fails++
      if (run.fails >= MAX_FAILS) this.giveUp(run, message(error))
    }
    await this.save(run)
  }

  private async save(run: Run) {
    run.updatedAt = Date.now()
    if (run.stage === 'done') run.record.finishedAt = new Date().toISOString()
    const runs = (await this.kv.get<RunRecord[]>('runs')) ?? []
    const record = { ...run.record, neurons: Math.round(run.record.neurons) }
    await this.kv.put('runs', [record, ...runs.filter(r => r.id !== record.id)].slice(0, 30))
    await this.kv.put('run', run)
    if (run.stage !== 'done') await this.kv.setAlarm(Date.now() + (run.fails ? 15_000 * run.fails : 500))
  }

  /** После трёх неудач подряд новость пропускается, а без новости запуск заканчивается. */
  private giveUp(run: Run, reason: string) {
    run.fails = 0
    if (run.stage === 'story' && run.story) {
      run.record.notes.push(`Новость «${run.candidates[run.story.chosen].title}» пропущена: ${reason}`)
      run.story = undefined
      this.nextStory(run)
    } else {
      run.record.notes.push(`Запуск остановлен: ${reason}`)
      run.stage = 'done'
    }
  }

  private async collect(run: Run, ai: AiBinding) {
    const seen = (await this.kv.get<Seen[]>('seen')) ?? []
    const published = new Set(seen.map(s => s.link))
    const results = await Promise.all(
      SOURCES.map(async source => {
        try {
          const fresh = (await readFeed(source)).filter(e => !published.has(e.link))
          return { report: { ...source, fresh: fresh.length }, entries: fresh.slice(0, PER_SOURCE) }
        } catch (error) {
          return { report: { ...source, fresh: 0, error: message(error) }, entries: [] }
        }
      }),
    )
    run.sources = results.map(r => r.report)
    run.record.found = run.sources.reduce((sum, s) => sum + s.fresh, 0)
    const entries = results.flatMap(r => r.entries)
    if (!entries.length) {
      run.record.notes.push('Свежих новостей нет.')
      run.stage = 'done'
      return
    }
    const duplicates = new Set(await findDuplicates(ai, entries, seen.slice(-40).map(s => s.title)))
    run.candidates = entries.filter((_, i) => !duplicates.has(i))
    run.stage = run.candidates.length ? 'vote' : 'done'
  }

  private async choose(run: Run, ai: AiBinding) {
    // Перемешиваем, чтобы по порядку нельзя было угадать сайт.
    const order = run.candidates.map((_, i) => i).sort(() => Math.random() - 0.5)
    run.votes = await Promise.all(VOTERS.map(model => vote(ai, model, run.candidates, order)))
    if (run.votes.every(v => !v.picks.length)) throw new Error('ни одна модель не проголосовала')
    run.ranking = rank(run.votes, run.candidates.length)
    run.stage = 'story'
    this.nextStory(run)
  }

  private votesFor(run: Run, index: number) {
    return run.votes.filter(v => v.picks.some(p => p.index === index)).length
  }

  /** Берёт следующую по голосам новость или заканчивает запуск. */
  private nextStory(run: Run) {
    const done = run.record.chosen.filter(c => c.newsId).length
    const chosen = run.ranking[run.next]
    const affordable = run.record.neurons + STORY_MIN <= RUN_BUDGET
    if (done >= run.stories || chosen === undefined || !affordable) {
      if (!affordable && done < run.stories) run.record.notes.push('Остановлено: запас нейронов на запуск кончился.')
      run.stage = 'done'
      return
    }
    run.next++
    run.record.chosen.push({ title: run.candidates[chosen].title, votes: this.votesFor(run, chosen) })
    run.story = {
      chosen,
      phase: 'text',
      spentBefore: run.record.neurons,
      checks: [],
      removed: [],
      lines: [],
      basePrompt: '',
      starts: [],
      branch: 0,
      variants: [],
      stopped: {},
      votes: [],
    }
  }

  private async step(run: Run, ai: AiBinding) {
    const story = run.story!
    if (story.phase === 'text') await this.writeText(run, story, ai)
    else if (story.phase === 'images') await this.drawNext(run, story, ai)
    else await this.publish(run, story, ai)
  }

  private async writeText(run: Run, story: Story, ai: AiBinding) {
    const source = await readArticle(run.candidates[story.chosen])
    if (source.length < 200) return this.giveUp(run, 'в источнике слишком мало текста')

    story.checks = []
    story.removed = []
    const rejected: string[] = []
    let good: string[] = []
    for (let attempt = 1; attempt <= TEXT_ATTEMPTS; attempt++) {
      const check = await checkText(ai, source, await retell(ai, source, rejected), attempt)
      story.checks.push(check)
      good = check.sentences.filter(s => s.supported).map(s => s.text)
      const bad = check.sentences.filter(s => !s.supported).map(s => s.text)
      if (!bad.length) break
      rejected.push(...bad)
      // После последней попытки всё неподтверждённое просто убирается.
      if (attempt === TEXT_ATTEMPTS) story.removed = bad
    }
    if (good.length < 3) return this.giveUp(run, 'пересказ не подтверждается источником')
    // Если заголовок не прошёл проверку, заголовком становится первое подтверждённое предложение.
    story.lines = good

    story.basePrompt = await illustrationPrompt(ai, story.lines)
    const extra = await addDetails(ai, story.basePrompt, 'a news illustration for a fantasy bookshop; no text, logos or real people')
    story.starts = [[], [extra]]
    story.phase = 'images'
  }

  /** Один шаг турнира: нарисовать следующий вариант и тут же его оценить. */
  private async drawNext(run: Run, story: Story, ai: AiBinding) {
    const branch = BRANCHES[story.branch]
    const own = story.variants.filter(v => v.branch === branch)
    const previous = own.at(-1)
    const added = previous ? [previous.next] : story.starts[story.branch]
    const lines = [...(previous ? previous.lines : [story.basePrompt]), ...added]

    const prompt = sentences(lines)
    const bytes = await drawImage(ai, { prompt: `${prompt} ${NEWS_RULES}`, width: 1024, height: 576 })
    const id = crypto.randomUUID()
    const buffer = bytes.buffer as ArrayBuffer
    await this.kv.put(imageKey(id), buffer)
    const verdict = await review(ai, { result: buffer, request: story.lines[0], prompt })

    const made = own.length // сколько вариантов ИИ уже сделано сверх первого, считая этот
    const variant = {
      id,
      branch,
      prompt,
      added,
      problem: verdict.problem,
      liked: verdict.liked,
      lines,
      next: verdict.line,
    }
    story.variants.push(variant)

    // Запас на вторую ветку: не меньше трёх картинок.
    const reserve = story.branch === 0 ? 3 * IMAGE_NEURONS : 0
    // Остаток делится поровну между новостями, которые ещё впереди.
    const left = run.stories - run.record.chosen.filter(c => c.newsId).length
    const limit = story.spentBefore + (RUN_BUDGET - story.spentBefore) / left
    const stop =
      made >= MIN_AI_VARIANTS && verdict.liked ? 'liked'
      : made === MAX_AI_VARIANTS ? 'limit'
      : made >= MIN_AI_VARIANTS && run.record.neurons + IMAGE_NEURONS * 2 + reserve + JUDGE_RESERVE > limit ? 'budget'
      : undefined
    if (!stop) return
    story.stopped[branch] = stop
    if (story.branch === 0) story.branch = 1
    else story.phase = 'judge'
  }

  private async publish(run: Run, story: Story, ai: AiBinding) {
    const order = story.variants.map(v => v.id).sort(() => Math.random() - 0.5)
    const images = await Promise.all(order.map(async id => (await this.image(id))!))
    story.votes = []
    for (const model of JUDGES) {
      try {
        const { winner, reason } = await judgeImages(ai, model, images, story.lines[0])
        story.votes.push({ model, winner: order[winner - 1], reason })
      } catch (error) {
        console.error('image judge failed', model, error)
        story.votes.push({ model, error: message(error) })
      }
    }
    const score = (id: string) => story.votes.filter(v => v.winner === id).length
    // При равенстве побеждает вариант, который понравился проверяющей модели, потом более поздний.
    const winner = [...story.variants].reverse().sort((a, b) => score(b.id) - score(a.id) || Number(b.liked) - Number(a.liked))[0].id

    const entry = run.candidates[story.chosen]
    const [title, ...body] = story.lines
    const item: NewsItem = {
      id: crypto.randomUUID(),
      publishedAt: new Date().toISOString(),
      title,
      sentences: body,
      link: entry.link,
      source: entry.source,
      image: winner,
      path: {
        sources: run.sources,
        candidates: run.candidates.map(({ title, summary, link, source, date }): Candidate => ({ title, summary, link, source, date })),
        votes: run.votes,
        criteria: CRITERIA,
        chosen: story.chosen,
        checks: story.checks,
        removed: story.removed,
        basePrompt: story.basePrompt,
        variants: story.variants.map(({ id, branch, prompt, added, problem, liked }) => ({ id, branch, prompt, added, problem, liked })),
        stopped: story.stopped,
        imageVotes: story.votes,
        winner,
      },
    }
    await this.kv.put(`item:${item.id}`, item)

    const items = (await this.kv.get<NewsFeed['items']>('items')) ?? []
    const summary = { id: item.id, publishedAt: item.publishedAt, title, source: item.source, image: winner }
    await this.kv.put('items', [summary, ...items].slice(0, 100))
    const seen = (await this.kv.get<Seen[]>('seen')) ?? []
    await this.kv.put('seen', [...seen, { link: entry.link, title: entry.title }].slice(-500))

    const chosen = run.record.chosen.at(-1)!
    chosen.newsId = item.id
    chosen.imageVotes = `${score(winner)} из ${story.votes.filter(v => v.winner).length}`
    run.story = undefined
    this.nextStory(run)
  }
}
