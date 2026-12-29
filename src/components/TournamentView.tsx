import { Card } from '@/components/ui/card'
import type { Branch, StudioSource, StudioVersion, Tournament } from '../types/studio'
import BranchGraph from './BranchGraph'

const BRANCHES: Array<{ id: Branch; title: string }> = [
  { id: 'А', title: 'Ветка А: ваш промпт как есть' },
  { id: 'Б', title: 'Ветка Б: промпт поправил ИИ' },
]

const shortName = (model: string) => model.split('/').at(-1)!

interface Props {
  tournament: Tournament
  versions: StudioVersion[]
  source: StudioSource | null
}

export default function TournamentView({ tournament, versions, source }: Props) {
  const find = (id: string) => versions.find(v => v.id === id)
  // Номер варианта: «А1», «Б3».
  const names = new Map(
    BRANCHES.flatMap(b =>
      tournament.entries.filter(e => e.branch === b.id).map((e, i) => [e.versionId, `${b.id}${i + 1}`] as const),
    ),
  )
  const score = (id: string) => tournament.votes.filter(v => v.winner === id).length
  const best = Math.max(0, ...tournament.entries.map(e => score(e.versionId)))
  const winners = best ? tournament.entries.filter(e => score(e.versionId) === best).map(e => e.versionId) : []
  const sourceUrl = find(tournament.entries[0]?.versionId ?? '')?.sourceId
  const photo = sourceUrl ? source?.url.replace(source.id, sourceUrl) : source?.url

  const branches = BRANCHES.map(branch => ({
    ...branch,
    stopped: tournament.stopped?.[branch.id],
    nodes: tournament.entries
      .filter(e => e.branch === branch.id)
      .flatMap(entry => {
        const version = find(entry.versionId)
        if (!version) return []
        return {
          key: entry.versionId,
          name: names.get(entry.versionId)!,
          image: version.url,
          prompt: [version.promptEn, ...(version.extra ?? [])].join(' + '),
          added: entry.added ?? [],
          problem: entry.problem,
          liked: entry.liked,
          votes: tournament.votes.length ? score(entry.versionId) : undefined,
          winner: winners.includes(entry.versionId),
        }
      }),
  }))

  return (
    <section aria-labelledby="studio-tournament" className="mt-8 flex flex-col gap-4">
      <h2 id="studio-tournament" className="font-heading text-2xl font-semibold">Турнир картинок</h2>
      <BranchGraph
        source={
          <Card className="flex flex-col items-center gap-2 p-3 text-sm">
            <p className="font-medium">Исходное фото</p>
            {photo && <img src={photo} alt="Исходное фото" className="max-h-56 rounded-lg" />}
            <p>Просьба: {tournament.prompt}</p>
            {tournament.size && <p className="text-muted-foreground">Размер товара: <span lang="en">{tournament.size}</span></p>}
          </Card>
        }
        branches={branches}
        footer={
          tournament.votes.length > 0 && (
            <Card className="flex flex-col gap-2 p-4 text-sm">
              <p className="font-medium">
                {winners.length === 1 && `Победил ${names.get(winners[0])}, голосов: ${best} из ${tournament.votes.length}.`}
                {winners.length > 1 && `Ничья: ${winners.map(id => names.get(id)).join(', ')} — по ${best} из ${tournament.votes.length}.`}
                {winners.length === 0 && 'Ни один голос не получен.'}
              </p>
              <ul className="flex flex-col gap-1">
                {tournament.votes.map(vote => (
                  <li key={vote.model}>
                    <span className="text-muted-foreground">{shortName(vote.model)}: </span>
                    {vote.winner ? <><strong>{names.get(vote.winner)}</strong>. {vote.reason}</> : <span className="text-destructive">{vote.error}</span>}
                  </li>
                ))}
              </ul>
            </Card>
          )
        }
      />
    </section>
  )
}
