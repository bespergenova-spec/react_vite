import { categoryLabels, products } from '../src/data/products'
import type { Category, Product } from '../src/types'

export const CATEGORIES: readonly Category[] = ['book', 'course', 'training']

export interface Filters {
  category?: Category
  maxPrice?: number
}

export type ParsedArgs = { ok: true; filters: Filters } | { ok: false; error: string }

/** Описание функции — дословно по заданию, не менять. */
export const FIND_PRODUCTS_DESCRIPTION =
  'Ищет товары в каталоге магазина. Вызывай всегда, когда покупатель спрашивает о товарах, ценах, наличии или подарке. Не вызывай для приветствий. Оба фильтра необязательны: без них вернёт весь каталог'

export const FIND_PRODUCTS_TOOL = {
  type: 'function' as const,
  function: {
    name: 'find_products',
    description: FIND_PRODUCTS_DESCRIPTION,
    parameters: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          enum: [...CATEGORIES],
          description: 'Категория: book — книги, course — курсы, training — тренинги',
        },
        max_price: {
          type: 'number',
          description: 'Максимальная цена в рублях, включительно',
        },
      },
      required: [],
    },
  },
}

/**
 * Проверка аргументов, которые прислала модель (уже разобранных из JSON).
 * Лишние ключи игнорируются, null считается «не задано».
 */
export function validateArgs(raw: Record<string, unknown>): ParsedArgs {
  const filters: Filters = {}

  const category = raw.category
  if (category !== undefined && category !== null && category !== '') {
    if (typeof category !== 'string' || !CATEGORIES.includes(category as Category)) {
      return {
        ok: false,
        error: `category должен быть одним из: ${CATEGORIES.join(', ')}. Получено: ${JSON.stringify(category)}`,
      }
    }
    filters.category = category as Category
  }

  const maxPrice = raw.max_price
  if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '') {
    const n = typeof maxPrice === 'string' ? Number(maxPrice.replace(/\s/g, '')) : maxPrice
    if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) {
      return {
        ok: false,
        error: `max_price должен быть неотрицательным числом (рубли). Получено: ${JSON.stringify(maxPrice)}`,
      }
    }
    filters.maxPrice = n
  }

  return { ok: true, filters }
}

function details(p: Product): Record<string, string | number> {
  const m = p.meta
  switch (m.kind) {
    case 'book':
      return { страниц: m.pages, жанр: m.genre, издательство: m.publisher, год: m.year }
    case 'course':
      return { длительность: m.duration, уроков: m.lessons, уровень: m.level, формат: m.format }
    case 'training':
      return { длительность: m.duration, формат: m.format, группа: m.groupSize, ближайшая_дата: m.nextDate }
  }
}

/** Единственный источник товаров и цен для консультанта. */
export function findProducts(filters: Filters) {
  return products
    .filter(p => (filters.category ? p.category === filters.category : true))
    .filter(p => (filters.maxPrice !== undefined ? p.price <= filters.maxPrice : true))
    .map(p => ({
      id: p.id,
      категория: categoryLabels[p.category],
      название: p.title,
      автор: p.author,
      цена_руб: p.price,
      ...(p.oldPrice ? { старая_цена_руб: p.oldPrice } : {}),
      рейтинг: p.rating,
      описание: p.description,
      ...details(p),
    }))
}
