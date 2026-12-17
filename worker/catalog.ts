import { aboutAuthor, book, formatLabels, formatPrice, products } from '../src/data/products.ts'
import type { Format } from '../src/types/index.ts'

// Категория каталога — это формат издания: пока только электронные книги.
export const CATEGORIES = ['ebook'] as const satisfies readonly Format[]

export interface FindProductsArgs {
  category?: Format
  max_price?: number
}

export interface ProductHit {
  id: string
  category: string
  title: string
  author: string
  genre: string
  price: string
  availability: string
  status: string
  description: string
}

export type ArgsCheck =
  | { ok: true; args: FindProductsArgs }
  | { ok: false; error: string }

export function checkFindProductsArgs(value: Record<string, unknown>): ArgsCheck {
  const args: FindProductsArgs = {}

  if (value.category !== undefined && value.category !== null) {
    if (typeof value.category !== 'string' || !(CATEGORIES as readonly string[]).includes(value.category)) {
      return { ok: false, error: `category должен быть одним из: ${CATEGORIES.join(', ')}` }
    }
    args.category = value.category as Format
  }

  if (value.max_price !== undefined && value.max_price !== null) {
    if (typeof value.max_price !== 'number' || !Number.isFinite(value.max_price) || value.max_price <= 0) {
      return { ok: false, error: 'max_price должен быть положительным числом (рубли)' }
    }
    args.max_price = value.max_price
  }

  return { ok: true, args }
}

export function findProducts(args: FindProductsArgs): ProductHit[] {
  const { category, max_price } = args
  return products
    .filter(p => (category ? p.format === category : true))
    // Без объявленной цены нельзя утверждать, что издание укладывается в бюджет.
    .filter(p => (max_price === undefined ? true : p.price !== null && p.price <= max_price))
    .map(p => ({
      id: p.id,
      category: formatLabels[p.format],
      title: p.title,
      author: p.author,
      genre: book.genre,
      price: formatPrice(p.price),
      availability: book.salesNote,
      status: book.status,
      description: p.description,
    }))
}

export function getAuthorInfo() {
  return {
    name: book.author,
    about: aboutAuthor,
    genre: book.genre,
    book_title: book.title,
    book_status: book.status,
    sales: book.salesNote,
    note: 'Других сведений об авторе в лавке нет.',
  }
}
