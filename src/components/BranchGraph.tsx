import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'

export interface GraphNode {
  key: string
  /** «А1», «Б3» */
  name: string
  image: string
  prompt: string
  /** строки, дописанные на стрелке к этому варианту */
  added: string[]
  problem?: string
  liked?: boolean
  /** сколько голосов; undefined, пока не голосовали */
  votes?: number
  winner?: boolean
}

export interface GraphBranch {
  id: string
  title: string
  nodes: GraphNode[]
  stopped?: string
}

const STOPPED: Record<string, string> = {
  liked: 'Ветка остановилась: модели понравилось.',
  limit: 'Ветка остановилась: сделано 4 варианта, это предел.',
  budget: 'Ветка остановилась: кончился запас нейронов на эту новость.',
}

/** Стрелка графа с подписью. */
export function Arrow({ label }: { label?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 py-1 text-center text-xs">
      <span aria-hidden className="h-4 w-px bg-border" />
      {label && <div className="max-w-full rounded-md border border-dashed px-2 py-1">{label}</div>}
      <span aria-hidden className="leading-none text-muted-foreground">▼</span>
    </div>
  )
}

/** Турнир в виде графа: источник, две ветки с подписанными стрелками и голоса судей внизу. */
export default function BranchGraph({ source, branches, footer }: { source: ReactNode; branches: GraphBranch[]; footer?: ReactNode }) {
  return (
    <div className="flex flex-col items-stretch">
      <div className="mx-auto w-full max-w-xs">{source}</div>
      {/* Развилка */}
      <div aria-hidden className="mx-auto h-4 w-px bg-border" />
      <div aria-hidden className="mx-auto hidden h-px w-1/2 bg-border md:block" />
      <div className="grid gap-x-6 gap-y-6 md:grid-cols-2">
        {branches.map(branch => (
          <section key={branch.id} aria-label={branch.title} className="flex flex-col items-center">
            <h4 className="pt-2 text-sm font-medium">{branch.title}</h4>
            <ol className="flex w-full max-w-sm flex-col">
              {branch.nodes.map(node => (
                <li key={node.key}>
                  <Arrow
                    label={
                      node.added.length ? (
                        <span lang="en">+ {node.added.join(' + ')}</span>
                      ) : (
                        <span className="text-muted-foreground">промпт без дописок</span>
                      )
                    }
                  />
                  <Card className={`flex flex-col gap-2 p-3 text-sm ${node.winner ? 'border-2 border-primary' : ''}`}>
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">{node.name}{node.winner && ' — победитель'}</p>
                      {node.votes !== undefined && <Badge variant={node.winner ? 'default' : 'outline'}>Голосов: {node.votes}</Badge>}
                    </div>
                    <img src={node.image} alt={`Вариант ${node.name}`} loading="lazy" className="w-full rounded-lg" />
                    <p lang="en" className="text-xs text-muted-foreground">{node.prompt}</p>
                    {node.liked !== undefined && (
                      <p className="text-xs">
                        <strong>{node.liked ? 'Модели нравится.' : 'Модели не нравится.'}</strong> {node.problem}
                      </p>
                    )}
                  </Card>
                </li>
              ))}
            </ol>
            {branch.stopped && <p className="pt-2 text-center text-xs text-muted-foreground">{STOPPED[branch.stopped]}</p>}
          </section>
        ))}
      </div>
      {footer && (
        <>
          <Arrow />
          {footer}
        </>
      )}
    </div>
  )
}
