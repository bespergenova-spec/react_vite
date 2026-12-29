export interface SourceReport {
  name: string
  url: string
  /** сколько свежих новостей дал сайт */
  fresh: number
  error?: string
}

export interface Candidate {
  title: string
  summary: string
  link: string
  source: string
  date: string
}

export interface NewsVote {
  model: string
  /** index — номер кандидата в списке candidates */
  picks: Array<{ index: number; reason: string }>
  error?: string
}

export interface TextCheck {
  attempt: number
  /** первое предложение — заголовок */
  sentences: Array<{ text: string; supported: boolean; quote: string }>
}

export interface NewsVariant {
  id: string
  branch: 'А' | 'Б'
  prompt: string
  added: string[]
  problem?: string
  liked?: boolean
}

export interface ImageVote {
  model: string
  winner?: string
  reason?: string
  error?: string
}

export interface NewsItem {
  id: string
  publishedAt: string
  title: string
  sentences: string[]
  link: string
  source: string
  /** id картинки-победителя */
  image: string
  path: {
    sources: SourceReport[]
    candidates: Candidate[]
    votes: NewsVote[]
    criteria: string[]
    /** номер этой новости в candidates */
    chosen: number
    checks: TextCheck[]
    /** предложения, убранные из-за того, что их нет в источнике */
    removed: string[]
    basePrompt: string
    variants: NewsVariant[]
    stopped: Partial<Record<'А' | 'Б', 'liked' | 'limit' | 'budget'>>
    imageVotes: ImageVote[]
    winner: string
  }
}

export type NewsSummary = Pick<NewsItem, 'id' | 'publishedAt' | 'title' | 'source' | 'image'>

/** Строка для таблицы запусков в README. */
export interface RunRecord {
  id: string
  trigger: 'cron' | 'button'
  startedAt: string
  finishedAt?: string
  found: number
  chosen: Array<{ title: string; votes: number; newsId?: string; imageVotes?: string }>
  neurons: number
  notes: string[]
}

export interface NewsFeed {
  items: NewsSummary[]
  runs: RunRecord[]
  /** что делает конвейер прямо сейчас; пусто, когда он стоит */
  status: string
}
