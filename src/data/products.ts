import type { Format, Product } from '../types/index.ts'

// Всё, что известно о магазине и книге, хранится здесь.
// Когда появятся название, цены — меняйте только этот файл.
export const SHOP_NAME = 'Книжная лавка Балнур'

export const book = {
  title: 'Название скоро',
  author: 'Балнур Есперген',
  genre: 'Фэнтези',
  status: 'Рукопись в работе',
  salesNote: 'Старт продаж скоро',
  annotation:
    'Фэнтези-роман, который пишется прямо сейчас. Название, обложка и аннотация появятся здесь, когда будут готовы.',
}

/** Только то, что известно точно: консультант отвечает об авторе по этому тексту. */
export const aboutAuthor = 'Пишет свой первый фэнтези-роман, названия у него пока нет.'

export const formatLabels: Record<Format, string> = {
  ebook: 'Электронная книга',
}

export const products: Product[] = [
  {
    id: 'ebook',
    format: 'ebook',
    title: book.title,
    author: book.author,
    price: null,
    description: 'Издание для телефона, планшета или ридера, чтобы история была всегда под рукой.',
  },
]

export function formatPrice(price: number | null): string {
  return price === null ? 'Цена будет объявлена' : `${price.toLocaleString('ru-RU')} ₽`
}

/** Этапы пути книги; current — тот, что идёт сейчас. */
export const stages = [
  { title: 'Рукопись', note: 'История пишется', current: true },
  { title: 'Редактура', note: 'Правки и корректура', current: false },
  { title: 'Обложка и вёрстка', note: 'Книга обретает облик', current: false },
  { title: 'Старт продаж', note: 'Скоро', current: false },
]
