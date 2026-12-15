export type Category = 'book' | 'course' | 'training'

export interface Product {
  id: string
  category: Category
  title: string
  author: string
  price: number
  oldPrice?: number
  image: string
  description: string
  rating: number
  reviewCount: number
  badge?: string
  meta: BookMeta | CourseMeta | TrainingMeta
}

export interface BookMeta {
  kind: 'book'
  pages: number
  genre: string
  publisher: string
  year: number
}

export interface CourseMeta {
  kind: 'course'
  duration: string
  lessons: number
  level: 'Начальный' | 'Средний' | 'Продвинутый'
  format: 'Видео' | 'Текст' | 'Смешанный'
}

export interface TrainingMeta {
  kind: 'training'
  duration: string
  format: 'Онлайн' | 'Офлайн' | 'Гибрид'
  groupSize: string
  nextDate: string
}

export interface CartItem {
  product: Product
  quantity: number
}

/** Запись журнала консультанта: один вызов функции, который запросила модель. */
export interface ToolLogEntry {
  name: string
  arguments: Record<string, unknown>
  resultCount: number
  error?: string
}

export interface ConsultantResponse {
  answer: string
  log: ToolLogEntry[]
}
