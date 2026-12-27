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
}

export interface CheckAnswer {
  question: string
  answer: 'да' | 'нет'
  reason: string
}

export interface StudioPhotos {
  source: StudioSource | null
  versions: StudioVersion[]
  /** id версии, которая стоит на сайте; null — обычная обложка */
  current: string | null
}
