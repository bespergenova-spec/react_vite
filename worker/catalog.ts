import { products } from '../src/data/products.ts'

export const CATEGORIES = ['book', 'course', 'training'] as const
export type CatalogCategory = (typeof CATEGORIES)[number]

export interface FindProductsArgs {
  category?: CatalogCategory
  max_price?: number
}

export interface ProductHit {
  id: string
  category: CatalogCategory
  title: string
  author: string
  price: number
  old_price?: number
  rating: number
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
    args.category = value.category as CatalogCategory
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
  return products
    .filter(p => (args.category ? p.category === args.category : true))
    .filter(p => (args.max_price !== undefined ? p.price <= args.max_price : true))
    .map(p => ({
      id: p.id,
      category: p.category,
      title: p.title,
      author: p.author,
      price: p.price,
      ...(p.oldPrice !== undefined ? { old_price: p.oldPrice } : {}),
      rating: p.rating,
      description: p.description,
    }))
}
