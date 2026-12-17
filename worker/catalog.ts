import { book, formatLabels, formatPrice, products } from '../src/data/products.ts'
import type { Format } from '../src/types/index.ts'

export const FORMATS = ['ebook'] as const satisfies readonly Format[]

export interface FindProductsArgs {
  format?: Format
}

export interface ProductHit {
  id: string
  format: string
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

  if (value.format !== undefined && value.format !== null) {
    if (typeof value.format !== 'string' || !(FORMATS as readonly string[]).includes(value.format)) {
      return { ok: false, error: `format должен быть одним из: ${FORMATS.join(', ')}` }
    }
    args.format = value.format as Format
  }

  return { ok: true, args }
}

export function findProducts(args: FindProductsArgs): ProductHit[] {
  return products
    .filter(p => (args.format ? p.format === args.format : true))
    .map(p => ({
      id: p.id,
      format: formatLabels[p.format],
      title: p.title,
      author: p.author,
      genre: book.genre,
      price: formatPrice(p.price),
      availability: book.salesNote,
      status: book.status,
      description: p.description,
    }))
}
