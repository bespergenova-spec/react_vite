import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import BranchGraph, { Arrow } from '../components/BranchGraph'
import { newsDate, newsImage, useNews } from '../lib/news'
import type { NewsItem } from '../types/news'

const shortName = (model: string) => model.split('/').at(-1)!
const BRANCHES = [
  { id: 'А' as const, title: 'Ветка А: промпт из новости' },
  { id: 'Б' as const, title: 'Ветка Б: промпт поправил ИИ' },
]

function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`step-${number}`} className="flex flex-col gap-3">
      <h3 id={`step-${number}`} className="font-heading text-center text-2xl font-semibold">{number}. {title}</h3>
      {children}
    </section>
  )
}

/** Путь новости: источники → кандидаты → голоса → пересказ и проверка → ветки картинок → победитель. */
function Path({ item }: { item: NewsItem }) {
  const { path } = item
  const names = new Map(
    BRANCHES.flatMap(b => path.variants.filter(v => v.branch === b.id).map((v, i) => [v.id, `${b.id}${i + 1}`] as const)),
  )
  const score = (id: string) => path.imageVotes.filter(v => v.winner === id).length
  const votesFor = (index: number) => path.votes.filter(v => v.picks.some(p => p.index === index)).length

  return (
    <div className="mt-12 border-t pt-8">
      <h2 className="font-heading mb-6 text-center text-3xl font-semibold">Путь новости</h2>

      <Step number={1} title="Источники">
        <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {path.sources.map(source => (
            <li key={source.url}>
              <Card className="h-full gap-1 p-3 text-center text-sm">
                <a href={source.url} rel="noreferrer" target="_blank" className="font-medium underline">{source.name}</a>
                <p className="text-muted-foreground">{source.error ? `Не прочитался: ${source.error}` : `Свежих: ${source.fresh}`}</p>
              </Card>
            </li>
          ))}
        </ul>
      </Step>
      <Arrow label="свежие новости без повторов" />

      <Step number={2} title="Кандидаты">
        <ol className="grid gap-2 text-sm sm:grid-cols-2">
          {path.candidates.map((candidate, index) => (
            <li key={candidate.link}>
              <Card className={`h-full flex-row items-start justify-between gap-2 p-3 ${index === path.chosen ? 'border-2 border-primary' : ''}`}>
                <p>
                  <a href={candidate.link} rel="noreferrer" target="_blank" className="hover:underline">{candidate.title}</a>
                  <span className="block text-xs text-muted-foreground">{candidate.source}{index === path.chosen && ' · эта новость'}</span>
                </p>
                <Badge variant={votesFor(index) ? 'default' : 'outline'}>{votesFor(index)}</Badge>
              </Card>
            </li>
          ))}
        </ol>
      </Step>
      <Arrow label="названия сайтов судьям не показаны" />

      <Step number={3} title="Голоса и причины">
        <ul className="list-disc pl-5 text-sm text-muted-foreground">
          {path.criteria.map(line => <li key={line}>{line}</li>)}
        </ul>
        <ul className="grid gap-3 md:grid-cols-3">
          {path.votes.map(vote => (
            <li key={vote.model}>
              <Card className="h-full gap-2 p-3 text-sm">
                <p className="font-medium">{shortName(vote.model)}</p>
                {vote.error && <p className="text-destructive">{vote.error}</p>}
                <ol className="list-decimal pl-5">
                  {vote.picks.map(pick => (
                    <li key={pick.index} className={pick.index === path.chosen ? 'font-medium' : ''}>
                      {path.candidates[pick.index]?.title}
                      <span className="block text-xs font-normal text-muted-foreground">{pick.reason}</span>
                    </li>
                  ))}
                </ol>
              </Card>
            </li>
          ))}
        </ul>
      </Step>
      <Arrow label={`выбрана новость, голосов: ${votesFor(path.chosen)} из ${path.votes.length}`} />

      <Step number={4} title="Пересказ и проверка по источнику">
        {path.checks.map(check => (
          <Card key={check.attempt} className="gap-2 p-4 text-sm">
            <p className="font-medium">Пересказ {check.attempt}</p>
            <ul className="flex flex-col gap-2">
              {check.sentences.map((sentence, i) => (
                <li key={i}>
                  <p>
                    <strong className={sentence.supported ? '' : 'text-destructive'}>{sentence.supported ? '✓ Есть в источнике.' : '✗ Не подтверждено источником.'}</strong>{' '}
                    {sentence.text}
                  </p>
                  {sentence.supported && <p lang="und" className="text-xs text-muted-foreground">Подтверждает: «{sentence.quote}»</p>}
                </li>
              ))}
            </ul>
          </Card>
        ))}
        {path.removed.length > 0 && <p className="text-sm">Убрано из текста: {path.removed.join(' ')}</p>}
      </Step>
      <Arrow label="проверенный пересказ → промпт картинки" />

      <Step number={5} title="Ветки картинок и голоса судей">
        <BranchGraph
          source={
            <Card className="gap-2 p-3 text-center text-sm">
              <p className="font-medium">Промпт из новости (без исходного фото)</p>
              <p lang="en" className="text-muted-foreground">{path.basePrompt}</p>
            </Card>
          }
          branches={BRANCHES.map(branch => ({
            ...branch,
            stopped: path.stopped[branch.id],
            nodes: path.variants
              .filter(v => v.branch === branch.id)
              .map(v => ({
                key: v.id,
                name: names.get(v.id)!,
                image: newsImage(v.id),
                prompt: v.prompt,
                added: v.added,
                problem: v.problem,
                liked: v.liked,
                votes: score(v.id),
                winner: v.id === path.winner,
              })),
          }))}
          footer={
            <Card className="gap-1 p-4 text-sm">
              {path.imageVotes.map(vote => (
                <p key={vote.model}>
                  <span className="text-muted-foreground">{shortName(vote.model)}: </span>
                  {vote.winner ? <><strong>{names.get(vote.winner)}</strong>. {vote.reason}</> : <span className="text-destructive">{vote.error}</span>}
                </p>
              ))}
            </Card>
          }
        />
      </Step>
      <Arrow />

      <Step number={6} title="Победитель">
        <figure className="mx-auto max-w-xl">
          <img src={newsImage(path.winner)} alt={`Победившая картинка ${names.get(path.winner)}`} className="w-full rounded-xl border-2 border-primary" />
          <figcaption className="pt-2 text-center text-sm">
            {names.get(path.winner)}, голосов: {score(path.winner)} из {path.imageVotes.filter(v => v.winner).length}
          </figcaption>
        </figure>
      </Step>
    </div>
  )
}

export default function NewsStory() {
  const { id } = useParams()
  const { data: item, error } = useNews<NewsItem>(`/api/news/${encodeURIComponent(id ?? '')}`)

  return (
    <main id="main" className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <Link to="/news" className="text-sm underline">← Все новости</Link>
      {error && <p role="alert" className="mt-6 text-sm text-destructive">{error}</p>}
      {!item && !error && <p role="status" className="mt-6 text-sm text-muted-foreground">Загружаю…</p>}
      {item && (
        <>
          <article className="mx-auto mt-4 max-w-2xl">
            <h1 className="font-heading text-4xl font-semibold">{item.title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{newsDate(item.publishedAt)} Пересказ и картинка сделаны нейросетями.</p>
            <img src={newsImage(item.image)} alt="" className="mt-4 aspect-video w-full rounded-xl object-cover" />
            <p className="mt-4 leading-relaxed">{item.sentences.join(' ')}</p>
            <p className="mt-4 text-sm">
              Источник: <a href={item.link} rel="noreferrer" target="_blank" className="underline">{item.source}</a>
            </p>
          </article>
          <Path item={item} />
        </>
      )}
    </main>
  )
}
