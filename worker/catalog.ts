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

// ---------- Заказ: черновик и подтверждение ----------

export const MAX_QUANTITY = 20
/** Правило лавки: предзаказ ограничен тиражом, в одни руки — не больше 5 штук за заказ. */
export const MAX_PER_ORDER = 5

export interface DraftLine {
  id: string
  /** название, по которому строку можно найти в каталоге заново */
  title: string
  format: string
  quantity: number
  /** null — цена ещё не объявлена */
  unit_price: number | null
  line_total: number | null
  unit_price_label: string
  line_total_label: string
}

export interface OrderDraft {
  items: DraftLine[]
  total_quantity: number
  /** null — хотя бы у одной позиции цена не объявлена, сумму посчитать нельзя */
  total: number | null
  total_label: string
}

export type DraftCheck =
  | { ok: true; draft: OrderDraft }
  | { ok: false; error: string }

function availableNames(catalog: readonly Product[]): string {
  return catalog.map(p => `«${p.title}»`).join(', ')
}

/**
 * Собирает черновик по названиям и количествам. Цены и сумму считает только этот код
 * по каталогу; всё, что прислали сверх названия и количества, игнорируется.
 */
export function buildDraft(rawItems: unknown, catalog: readonly Product[] = products): DraftCheck {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { ok: false, error: 'items должен быть непустым списком: [{ "name": название товара, "quantity": количество }]' }
  }

  const quantities = new Map<string, number>()
  const order: Product[] = []

  for (const raw of rawItems) {
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
      return { ok: false, error: 'Каждый элемент items должен быть объектом { "name": …, "quantity": … }' }
    }
    const { name, quantity } = raw as { name?: unknown; quantity?: unknown }

    if (typeof name !== 'string' || name.trim() === '') {
      return { ok: false, error: 'У каждой позиции должно быть название товара (name)' }
    }
    const wanted = name.trim().toLowerCase()
    const product = catalog.find(p => p.title.toLowerCase() === wanted || p.id.toLowerCase() === wanted)
    if (!product) {
      return { ok: false, error: `Товара «${name.trim()}» нет в каталоге. Есть: ${availableNames(catalog)}` }
    }

    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      return { ok: false, error: `Количество «${product.title}» должно быть целым числом от 1 до ${MAX_QUANTITY}` }
    }

    const total = (quantities.get(product.id) ?? 0) + quantity
    if (total > MAX_QUANTITY) {
      return { ok: false, error: `Количество «${product.title}» не может быть больше ${MAX_QUANTITY}` }
    }
    if (!quantities.has(product.id)) order.push(product)
    quantities.set(product.id, total)
  }

  const items: DraftLine[] = order.map(p => {
    const quantity = quantities.get(p.id) ?? 0
    const lineTotal = p.price === null ? null : p.price * quantity
    return {
      id: p.id,
      title: p.title,
      format: formatLabels[p.format],
      quantity,
      unit_price: p.price,
      line_total: lineTotal,
      unit_price_label: formatPrice(p.price),
      line_total_label: formatPrice(lineTotal),
    }
  })

  const totalQuantity = items.reduce((sum, line) => sum + line.quantity, 0)
  if (totalQuantity > MAX_PER_ORDER) {
    return {
      ok: false,
      error: `Правило лавки: в одном заказе не больше ${MAX_PER_ORDER} штук, а запрошено ${totalQuantity}.`,
    }
  }
  const total = items.some(line => line.line_total === null)
    ? null
    : items.reduce((sum, line) => sum + (line.line_total ?? 0), 0)

  return {
    ok: true,
    draft: { items, total_quantity: totalQuantity, total, total_label: formatPrice(total) },
  }
}

/** Номер заказа; заказ нигде не сохраняется. */
export function newOrderNumber(): string {
  const digits = crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000
  return String(digits).padStart(6, '0')
}
