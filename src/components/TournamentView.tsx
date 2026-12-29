import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { Branch, StudioVersion, Tournament } from '../types/studio'

const BRANCHES: Array<{ id: Branch; title: string }> = [
  { id: 'А', title: 'Ветка А: ваш промпт как есть' },
  { id: 'Б', title: 'Ветка Б: промпт поправил ИИ' },
]

const shortName = (model: string) => model.split('/').at(-1)!

export default function TournamentView({ tournament, versions }: { tournament: Tournament; versions: StudioVersion[] }) {
  const find = (id: string) => versions.find(v => v.id === id)
  // Номер варианта: «А1», «Б3».
  const names = new Map(
    BRANCHES.flatMap(b =>
      tournament.entries.filter(e => e.branch === b.id).map((e, i) => [e.versionId, `${b.id}${i + 1}`] as const),
    ),
  )
  const score = (id: string) => tournament.votes.filter(v => v.winner === id).length
  const best = Math.max(0, ...tournament.entries.map(e => score(e.versionId)))
  const winners = best ? tournament.entries.filter(e => score(e.versionId) === best) : []

  return (
    <section aria-labelledby="studio-tournament" className="mt-8 flex flex-col gap-4">
      <h2 id="studio-tournament" className="font-heading text-2xl font-semibold">Турнир картинок</h2>
      <p className="text-sm text-muted-foreground">Просьба: {tournament.prompt}</p>

      {tournament.votes.length > 0 && (
        <Card className="flex flex-col gap-2 p-4 text-sm">
          <p className="font-medium">
            {winners.length === 1 && `Победил ${names.get(winners[0].versionId)}, голосов: ${best} из ${tournament.votes.length}.`}
            {winners.length > 1 && `Ничья: ${winners.map(w => names.get(w.versionId)).join(', ')} — по ${best} из ${tournament.votes.length}.`}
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
      )}

      {BRANCHES.map(branch => (
        <div key={branch.id} className="flex flex-col gap-2">
          <h3 className="font-medium">{branch.title}</h3>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tournament.entries.filter(e => e.branch === branch.id).map(entry => {
              const version = find(entry.versionId)
              if (!version) return null
              return (
                <li key={entry.versionId}>
                  <Card className="flex h-full flex-col gap-2 p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">{names.get(entry.versionId)}</p>
                      {tournament.votes.length > 0 && (
                        <Badge variant={winners.includes(entry) ? 'default' : 'outline'}>Голосов: {score(entry.versionId)}</Badge>
                      )}
                    </div>
                    <img src={version.url} alt={`Вариант ${names.get(entry.versionId)}`} className="w-full rounded-lg" />
                    {entry.problem && <p><span className="text-muted-foreground">Что исправлял ИИ: </span>{entry.problem}</p>}
                    <p lang="en" className="text-xs text-muted-foreground">{version.promptEn}</p>
                  </Card>
                </li>
              )
            })}
          </ol>
        </div>
      ))}
    </section>
  )
}
