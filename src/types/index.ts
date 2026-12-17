export type Format = 'ebook'

export interface Product {
  id: string
  format: Format
  title: string
  author: string
  /** null — цена ещё не объявлена */
  price: number | null
  description: string
}

