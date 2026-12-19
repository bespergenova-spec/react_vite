import { aboutAuthor, book, formatLabels, formatPrice, products } from '../src/data/products.ts'
import type { Format, Product } from '../src/types/index.ts'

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
      return { ok: false, error: 'max_price должен быть положительным числом (тенге)' }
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
      status: p.status,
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

// ---------- Подборка для корзины ----------

export interface DraftLine {
  id: string
  /** название, по которому строку можно найти в каталоге заново */
  title: string
  format: string
  /** null — цена ещё не объявлена */
  price: number | null
  price_label: string
}

export interface CartDraft {
  items: DraftLine[]
  /** null — хотя бы у одной книги цена не объявлена, сумму посчитать нельзя */
  total: number | null
  total_label: string
}

export type DraftCheck =
  | { ok: true; draft: CartDraft }
  | { ok: false; error: string }

function availableNames(catalog: readonly Product[]): string {
  return catalog.map(p => `«${p.title}»`).join(', ')
}

/**
 * Собирает подборку по названиям. Электронная книга нужна в одном экземпляре, поэтому
 * повторы сливаются. Цены и сумму считает только этот код по каталогу; всё, что прислали
 * сверх названия, игнорируется.
 */
export function buildDraft(rawItems: unknown, catalog: readonly Product[] = products): DraftCheck {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { ok: false, error: 'items должен быть непустым списком: [{ "name": название товара }]' }
  }

  const picked = new Map<string, Product>()

  for (const raw of rawItems) {
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
      return { ok: false, error: 'Каждый элемент items должен быть объектом { "name": … }' }
    }
    const { name } = raw as { name?: unknown }

    if (typeof name !== 'string' || name.trim() === '') {
      return { ok: false, error: 'У каждой позиции должно быть название товара (name)' }
    }
    const wanted = name.trim().toLowerCase()
    const product = catalog.find(p => p.title.toLowerCase() === wanted || p.id.toLowerCase() === wanted)
    if (!product) {
      return { ok: false, error: `Товара «${name.trim()}» нет в каталоге. Есть: ${availableNames(catalog)}` }
    }
    picked.set(product.id, product)
  }

  const items: DraftLine[] = [...picked.values()].map(p => ({
    id: p.id,
    title: p.title,
    format: formatLabels[p.format],
    price: p.price,
    price_label: formatPrice(p.price),
  }))

  const total = items.some(line => line.price === null)
    ? null
    : items.reduce((sum, line) => sum + (line.price ?? 0), 0)

  return { ok: true, draft: { items, total, total_label: formatPrice(total) } }
}
