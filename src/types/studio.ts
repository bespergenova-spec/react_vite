export interface StudioSource {
  id: string
  url: string
  width: number
  height: number
}

export interface StudioVersion {
  id: string
  url: string
  extension: 'png' | 'jpg'
  /** промпт, как его написали */
  prompt: string
  /** перевод, который получила модель */
  promptEn: string
  createdAt: string
  /** из какого исходного фото сделана; у старых версий не записано */
  sourceId?: string
  /** строки, дописанные после проверок в цепочке «Создать с проверкой» */
  extra?: string[]
}

export interface CheckAnswer {
  question: string
  answer: 'да' | 'нет'
  reason: string
}

export type Branch = 'А' | 'Б'

export interface Vote {
  model: string
  /** id версии, за которую голос */
  winner?: string
  reason?: string
  error?: string
}

export interface Tournament {
  prompt: string
  entries: Array<{
    versionId: string
    branch: Branch
    /** строки, дописанные на стрелке к этому варианту */
    added?: string[]
    /** что модель увидела не так в этом варианте */
    problem?: string
    liked?: boolean
  }>
  /** настоящий размер товара: увидела модель или ответил владелец */
  size?: string
  /** почему ветка остановилась */
  stopped?: Partial<Record<Branch, 'liked' | 'limit'>>
  /** порядок вариантов на листе, который видели судьи */
  order: string[]
  votes: Vote[]
}

export interface StudioPhotos {
  tournament?: Tournament
  source: StudioSource | null
  versions: StudioVersion[]
  /** id версии, которая стоит на сайте; null — обычная обложка */
  current: string | null
}
