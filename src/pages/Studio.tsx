import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Download } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import BookCover from '../components/BookCover'
import NewsRunPanel from '../components/NewsRunPanel'
import TournamentView from '../components/TournamentView'
import { products } from '../data/products'
import { contactSheet } from '../lib/contactSheet'
import { coverToSource, fileToSource } from '../lib/studioImage'
import { usePhotos } from '../store/photosContext'
import type { Branch, CheckAnswer, StudioPhotos, StudioVersion, Tournament, Vote } from '../types/studio'

const PASSWORD_KEY = 'studio-password'
const MAX_ATTEMPTS = 3
const JUDGE_COUNT = 3
// Каждая ветка делает от 2 до 4 вариантов от ИИ, пока модели не понравится.
const MIN_AI_VARIANTS = 2
const MAX_AI_VARIANTS = 4

interface Step {
  version: StudioVersion
  answers?: CheckAnswer[]
  /** строка, дописанная в промпт по итогам этой проверки */
  added?: string
}

class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('X-Studio-Password', encodeURIComponent(sessionStorage.getItem(PASSWORD_KEY) ?? ''))
  const response = await fetch(`/api/studio/${path}`, { ...init, headers })
  const body = (await response.json().catch(() => null)) as (T & { error?: string }) | null
  if (!response.ok || !body) throw new ApiError(body?.error ?? 'Сервер не ответил. Попробуйте ещё раз.', response.status)
  return body
}

const jsonInit = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

function Answers({ answers, label }: { answers: CheckAnswer[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-col gap-2 text-sm">
      {answers.map((item, n) => (
        <li key={n}>
          <p className="text-muted-foreground">{item.question}</p>
          <p>
            <strong className={item.answer === 'нет' ? 'text-destructive' : undefined}>
              {item.answer === 'да' ? 'Да' : 'Нет'}.
            </strong>{' '}
            {item.reason}
          </p>
        </li>
      ))}
    </ul>
  )
}

export default function Studio() {
  const [productId, setProductId] = useState(products[0].id)
  const [data, setData] = useState<StudioPhotos | null>(null)
  const [prompt, setPrompt] = useState('')
  const [translation, setTranslation] = useState('')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [locked, setLocked] = useState(false)
  const [password, setPassword] = useState('')
  const [checks, setChecks] = useState<Record<string, { answers?: CheckAnswer[]; error?: string }>>({})
  const [checking, setChecking] = useState('')
  const [steps, setSteps] = useState<Step[]>([])
  const [sizeQuestion, setSizeQuestion] = useState<{ question: string; answer: (value: string | null) => void } | null>(null)
  const [size, setSize] = useState('')
  const coverRef = useRef<HTMLDivElement>(null)
  const { setPhoto } = usePhotos()
  const product = products.find(p => p.id === productId)!

  const fail = useCallback((reason: unknown) => {
    if (reason instanceof ApiError && reason.status === 401) setLocked(true)
    setError(reason instanceof Error ? reason.message : 'Что-то пошло не так')
  }, [])

  const load = useCallback(
    async (id: string, isStale: () => boolean = () => false) => {
      try {
        const next = await api<StudioPhotos>(id)
        if (isStale()) return
        setData(next)
        setLocked(false)
        setError('')
      } catch (reason) {
        if (!isStale()) fail(reason)
      }
    },
    [fail],
  )

  useEffect(() => {
    let stale = false
    setData(null)
    setTranslation('')
    setSteps([])
    load(productId, () => stale)
    return () => {
      stale = true
    }
  }, [productId, load])

  /** Выполняет действие и не даёт запустить второе, пока оно идёт. */
  async function run(label: string, action: () => Promise<void>) {
    setBusy(label)
    setError('')
    try {
      await action()
    } catch (reason) {
      fail(reason)
    } finally {
      setBusy('')
    }
  }

  async function saveSource(source: Awaited<ReturnType<typeof fileToSource>>) {
    const next = await api<StudioPhotos>(`${productId}/source?width=${source.width}&height=${source.height}`, {
      method: 'PUT',
      body: source.blob,
    })
    setData(next)
  }

  /** Готовит исходное фото и переводит промпт. */
  async function prepare() {
    setTranslation('')
    // Пока своё фото не загружено, исходное — это обложка товара.
    if (!data?.source) await saveSource(await coverToSource(coverRef.current!.querySelector('svg')!))
    const { promptEn } = await api<{ promptEn: string }>('translate', jsonInit('POST', { prompt }))
    setTranslation(promptEn)
    return promptEn
  }

  async function generate(promptEn: string, extra: string[] = []) {
    const next = await api<StudioPhotos>(`${productId}/generate`, jsonInit('POST', { prompt, promptEn, extra }))
    setData(next)
    return next.versions.at(-1)!
  }

  function create(event: FormEvent) {
    event.preventDefault()
    run('Перевожу промпт…', async () => {
      const promptEn = await prepare()
      setBusy('Создаю фото…')
      await generate(promptEn)
    })
  }

  /** Рисует и проверяет, пока на все вопросы не будет «да», но не больше MAX_ATTEMPTS раз. */
  function createChecked() {
    run('Перевожу промпт…', async () => {
      setSteps([])
      const promptEn = await prepare()
      const extra: string[] = []
      for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        const label = `Попытка ${attempt} из ${MAX_ATTEMPTS}:`
        setBusy(`${label} создаю фото…`)
        const version = await generate(promptEn, extra)
        const step: Step = { version }
        const show = () => setSteps(old => [...old.slice(0, attempt - 1), { ...step }])
        show()

        setBusy(`${label} проверяю…`)
        const { answers } = await api<{ answers: CheckAnswer[] }>(`${productId}/check`, jsonInit('POST', { version: version.id }))
        step.answers = answers
        show()
        setChecks(old => ({ ...old, [version.id]: { answers } }))

        const problems = answers.filter(a => a.answer === 'нет')
        if (!problems.length || attempt === MAX_ATTEMPTS) return
        setBusy(`${label} дописываю промпт…`)
        const { line } = await api<{ line: string }>(`${productId}/fix`, jsonInit('POST', { promptEn, extra, problems }))
        extra.push(line)
        step.added = line
        show()
      }
    })
  }

  const saveTournament = async (tournament: Tournament) =>
    setData(await api<StudioPhotos>(`${productId}/tournament`, jsonInit('PUT', { tournament })))

  /** Три модели по очереди смотрят на один лист и называют победителя. */
  async function vote(tournament: Tournament, state: StudioPhotos) {
    const urls = tournament.order.map(id => state.versions.find(v => v.id === id)!.url)
    const made = state.versions.find(v => v.id === tournament.order[0])!
    const sheet = await contactSheet(`/api/photos/${productId}/${made.sourceId}`, urls)
    const votes: Vote[] = []
    for (let judge = 0; judge < JUDGE_COUNT; judge++) {
      setBusy(`Голосует модель ${judge + 1} из ${JUDGE_COUNT}…`)
      const query = new URLSearchParams({ judge: String(judge), count: String(urls.length), prompt: tournament.prompt })
      const answer = await api<{ model: string; winner?: number; reason?: string; error?: string }>(
        `${productId}/vote?${query}`,
        { method: 'POST', body: sheet },
      )
      votes.push({
        model: answer.model,
        winner: answer.winner ? tournament.order[answer.winner - 1] : undefined,
        reason: answer.reason,
        error: answer.error,
      })
      await saveTournament({ ...tournament, votes: [...votes] })
    }
  }

  /** Задаёт владельцу один вопрос о размере; null — отменить турнир. */
  async function askSize(): Promise<{ size?: string; line?: string } | null> {
    setBusy('Смотрю, понятен ли размер товара…')
    const found = await api<{ known: boolean; size: string; question: string }>(`${productId}/size`, jsonInit('POST', { prompt }))
    let size = found.size
    if (!found.known) {
      setBusy('Нужен ваш ответ о размере товара.')
      setSize('')
      const answer = await new Promise<string | null>(resolve => setSizeQuestion({ question: found.question, answer: resolve }))
      setSizeQuestion(null)
      if (answer === null) return null
      setBusy('Перевожу ответ…')
      size = (await api<{ promptEn: string }>('translate', jsonInit('POST', { prompt: answer }))).promptEn
    }
    return { size, line: `Real size of the product: ${size.replace(/[.\s]+$/, '')}. Draw it in true proportion to everything around it` }
  }

  function startTournament() {
    run('Перевожу промпт…', async () => {
      const promptEn = await prepare()
      const measured = await askSize()
      if (!measured) return
      const tournament: Tournament = { prompt, size: measured.size, entries: [], order: [], votes: [], stopped: {} }
      const base = measured.line ? [measured.line] : []
      const save = () => saveTournament({ ...tournament, entries: [...tournament.entries], stopped: { ...tournament.stopped } })

      setBusy('ИИ дописывает промпт для ветки Б…')
      const better = await api<{ line: string }>(`${productId}/rewrite`, jsonInit('POST', { promptEn: [promptEn, ...base].join('. ') }))
      const starts: Array<[Branch, string[]]> = [['А', base], ['Б', [...base, better.line]]]

      for (const [branch, start] of starts) {
        let lines = start
        setBusy(`Ветка ${branch}: создаю первый вариант…`)
        let version = await generate(promptEn, lines)
        let entry: Tournament['entries'][number] = { versionId: version.id, branch, added: start }
        tournament.entries.push(entry)
        await save()

        // made — сколько вариантов ИИ уже сделал сверх первого.
        for (let made = 0; ; made++) {
          setBusy(`Ветка ${branch}: ИИ смотрит вариант ${made + 1}…`)
          const verdict = await api<{ liked: boolean; problem: string; line: string }>(
            `${productId}/improve`,
            jsonInit('POST', { version: version.id }),
          )
          Object.assign(entry, { liked: verdict.liked, problem: verdict.problem })
          const stop = made >= MIN_AI_VARIANTS && verdict.liked ? 'liked' : made === MAX_AI_VARIANTS ? 'limit' : undefined
          if (stop) tournament.stopped![branch] = stop
          await save()
          if (stop) break

          lines = [...lines, verdict.line]
          setBusy(`Ветка ${branch}: создаю вариант ${made + 2}…`)
          version = await generate(promptEn, lines)
          entry = { versionId: version.id, branch, added: [verdict.line] }
          tournament.entries.push(entry)
          await save()
        }
      }

      // Перемешиваем, чтобы судьи не знали, где какая ветка.
      tournament.order = tournament.entries.map(e => e.versionId)
      for (let i = tournament.order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[tournament.order[i], tournament.order[j]] = [tournament.order[j], tournament.order[i]]
      }
      await vote(tournament, await api<StudioPhotos>(productId))
    })
  }

  function revote() {
    run('Собираю лист…', () => vote({ ...data!.tournament!, votes: [] }, data!))
  }

  function upload(file: File | undefined) {
    if (file) run('Загружаю фото…', async () => saveSource(await fileToSource(file)))
  }

  function replace(version: string | null) {
    run('Заменяю фото на сайте…', async () => {
      const next = await api<StudioPhotos>(`${productId}/current`, jsonInit('PUT', { version }))
      setData(next)
      setPhoto(productId, next.versions.find(v => v.id === next.current)?.url ?? null)
    })
  }

  // Ошибка проверки видна под той же картинкой, а не вверху страницы.
  function check(version: string) {
    setChecking(version)
    run('Проверяю фото…', async () => {
      setChecks(old => ({ ...old, [version]: {} }))
      try {
        const result = await api<{ answers: CheckAnswer[] }>(`${productId}/check`, jsonInit('POST', { version }))
        setChecks(old => ({ ...old, [version]: result }))
      } catch (reason) {
        if (reason instanceof ApiError && reason.status === 401) throw reason
        setChecks(old => ({ ...old, [version]: { error: (reason as Error).message } }))
      } finally {
        setChecking('')
      }
    })
  }

  function unlock(event: FormEvent) {
    event.preventDefault()
    sessionStorage.setItem(PASSWORD_KEY, password)
    load(productId)
  }

  if (locked) {
    return (
      <main id="main" className="mx-auto max-w-sm px-4 py-24">
        <h1 className="font-heading mb-6 text-4xl font-semibold">Фотостудия</h1>
        <form onSubmit={unlock} className="flex flex-col gap-3">
          <Label htmlFor="studio-password">Пароль владельца</Label>
          <Input id="studio-password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
          <Button type="submit">Войти</Button>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </form>
      </main>
    )
  }

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="font-heading text-5xl font-semibold">Фотостудия</h1>
      <p className="mt-2 text-muted-foreground">Выберите товар, напишите, что изменить на фото, и нажмите «Создать». Выделить товар на фоне студия просит модель сама.</p>

      <form onSubmit={create} className="mt-8 flex max-w-2xl flex-col items-start gap-3">
        <Label htmlFor="studio-product">Товар</Label>
        <Select value={productId} onValueChange={setProductId} disabled={busy !== ''}>
          <SelectTrigger id="studio-product">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {products.map(p => (
              <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Label htmlFor="studio-prompt">Промпт по-русски</Label>
        <Textarea
          id="studio-prompt"
          value={prompt}
          maxLength={500}
          onChange={e => setPrompt(e.target.value)}
          placeholder="Например: положи книгу на деревянный стол рядом со свечой"
        />
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={!data || busy !== '' || prompt.trim() === ''}>Создать</Button>
          <Button type="button" variant="outline" disabled={!data || busy !== '' || prompt.trim() === ''} onClick={createChecked}>
            Создать с проверкой
          </Button>
          <Button type="button" variant="outline" disabled={!data || busy !== '' || prompt.trim() === ''} onClick={startTournament}>
            Турнир картинок
          </Button>
        </div>
        <p role="status" className="text-sm text-muted-foreground">{busy}</p>
        {translation && (
          <p className="text-sm">
            <span className="text-muted-foreground">Перевод для модели: </span>
            <span lang="en">{translation}</span>
          </p>
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </form>

      {sizeQuestion && (
        <form
          onSubmit={event => {
            event.preventDefault()
            if (size.trim()) sizeQuestion.answer(size.trim())
          }}
          className="mt-4 flex max-w-2xl flex-col items-start gap-2 rounded-xl border-2 border-primary p-4"
        >
          <Label htmlFor="studio-size">{sizeQuestion.question}</Label>
          <Input id="studio-size" autoFocus value={size} maxLength={200} onChange={e => setSize(e.target.value)} placeholder="Например: высота 21 см, ширина 14 см" />
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={!size.trim()}>Продолжить турнир</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => sizeQuestion.answer(null)}>Отменить</Button>
          </div>
        </form>
      )}

      {steps.length > 0 && (
        <section aria-labelledby="studio-steps" className="mt-8 flex flex-col gap-3">
          <h2 id="studio-steps" className="font-heading text-2xl font-semibold">Шаги проверки</h2>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.version.id}>
                <Card className="flex h-full flex-col gap-3 p-3">
                  <h3 className="text-sm font-medium">Попытка {i + 1}</h3>
                  <img src={step.version.url} alt={`Попытка ${i + 1}: ${step.version.prompt}`} className="w-full rounded-lg" />
                  {step.answers && <Answers answers={step.answers} label={`Проверка попытки ${i + 1}`} />}
                  {step.added && (
                    <p className="text-sm">
                      <span className="text-muted-foreground">Дописано в промпт: </span>
                      <span lang="en">{step.added}</span>
                    </p>
                  )}
                  {step.answers?.every(a => a.answer === 'да') && <p className="text-sm font-medium">Все ответы «да».</p>}
                  {i + 1 === MAX_ATTEMPTS && step.answers?.some(a => a.answer === 'нет') && (
                    <p className="text-sm font-medium">Попытки закончились, ответы «нет» остались.</p>
                  )}
                </Card>
              </li>
            ))}
          </ol>
        </section>
      )}

      {data?.tournament && data.tournament.entries.length > 0 && (
        <>
          <TournamentView tournament={data.tournament} versions={data.versions} source={data.source} />
          {data.tournament.order.length > 0 && (
            <Button variant="outline" size="sm" className="mt-3" disabled={busy !== ''} onClick={revote}>
              Проголосовать заново
            </Button>
          )}
        </>
      )}

      <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,16rem)_1fr]">
        <section aria-labelledby="studio-source" className="flex flex-col gap-3">
          <h2 id="studio-source" className="font-heading text-2xl font-semibold">Исходное фото</h2>
          {data?.source ? (
            <img src={data.source.url} alt={`Исходное фото: ${product.title}`} className="w-full max-w-64 rounded-xl border" />
          ) : (
            <div ref={coverRef} className="max-w-64">
              <BookCover title={product.title} />
            </div>
          )}
          <Label htmlFor="studio-file">Загрузить своё фото</Label>
          <Input
            id="studio-file"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={!data || busy !== ''}
            onChange={e => {
              upload(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          {data?.current && (
            <Button variant="outline" size="sm" disabled={busy !== ''} onClick={() => replace(null)}>
              Вернуть обложку на сайт
            </Button>
          )}
        </section>

        <section aria-labelledby="studio-versions" className="flex flex-col gap-3">
          <h2 id="studio-versions" className="font-heading text-2xl font-semibold">Версии</h2>
          {!data?.versions.length && <p className="text-sm text-muted-foreground">Версий пока нет.</p>}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data?.versions.map((version, i) => (
              <li key={version.id}>
                <Card className="flex h-full flex-col gap-3 p-3">
                  <img src={version.url} alt={`Версия ${i + 1}: ${version.prompt}`} className="w-full rounded-lg" />
                  <div role="status">
                    {checking === version.id && <p className="text-sm text-muted-foreground">Проверяю фото…</p>}
                    {checks[version.id]?.error && <p className="text-sm text-destructive">{checks[version.id].error}</p>}
                    {checks[version.id]?.answers && (
                      <Answers answers={checks[version.id].answers!} label={`Проверка версии ${i + 1}`} />
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">Версия {i + 1}</p>
                    {data.current === version.id && <Badge>Сейчас на сайте</Badge>}
                  </div>
                  <p className="text-sm">{version.prompt}</p>
                  <p lang="en" className="text-xs text-muted-foreground">{[version.promptEn, ...(version.extra ?? [])].join(' + ')}</p>
                  <div className="mt-auto flex flex-wrap gap-2">
                    <Button asChild variant="outline" size="sm">
                      <a href={version.url} download={`${productId}-v${i + 1}.${version.extension}`}>
                        <Download /> Скачать
                      </a>
                    </Button>
                    <Button variant="outline" size="sm" disabled={busy !== ''} onClick={() => check(version.id)}>
                      Проверить
                    </Button>
                    <Button size="sm" disabled={busy !== '' || data.current === version.id} onClick={() => replace(version.id)}>
                      Заменить на сайте
                    </Button>
                  </div>
                </Card>
              </li>
            )).reverse()}
          </ul>
        </section>
      </div>

      <NewsRunPanel start={() => api('news/run', jsonInit('POST', {}))} />
    </main>
  )
}
