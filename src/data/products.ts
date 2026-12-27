import type { Format, Product } from '../types/index.ts'

// Всё, что известно о магазине и книге, хранится здесь.
// Когда появятся название, цены — меняйте только этот файл.
export const SHOP_NAME = 'Книжная лавка Балнур'

export const book = {
  title: 'Гусыня и предатель короны',
  author: 'Балнур Есперген',
  genre: 'Фэнтези',
  status: 'Рукопись в работе',
  salesNote: 'Старт продаж скоро',
  annotation:
    'Фэнтези-роман, который пишется прямо сейчас. Обложка и аннотация появятся здесь, когда будут готовы.',
}

/** Только то, что известно точно: консультант отвечает об авторе по этому тексту. */
export const aboutAuthor = 'Пишет свой первый фэнтези-роман «Гусыня и предатель короны».'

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
    status: book.status,
    description: 'Издание для телефона, планшета или ридера, чтобы история была всегда под рукой.',
  },
  // Выдуманные книги для примера.
  {
    id: 'amber-throne',
    format: 'ebook',
    title: 'Пепел янтарного трона',
    author: book.author,
    price: 1900,
    status: 'Готовится к выходу',
    description: 'Наследница сожжённого королевства ищет осколки трона, пока их не собрал тот, кто его поджёг.',
  },
  {
    id: 'river-mapmaker',
    format: 'ebook',
    title: 'Картограф забытых рек',
    author: book.author,
    price: 2800,
    status: 'Готовится к выходу',
    description: 'Молодой картограф наносит на карту реки, которых никто не помнит, и они начинают возвращаться.',
  },
  {
    id: 'glass-moon',
    format: 'ebook',
    title: 'Колокол стеклянной луны',
    author: book.author,
    price: 4500,
    status: 'Готовится к выходу',
    description: 'Раз в сто лет над городом звонит колокол, и один из жителей исчезает из памяти всех остальных.',
  },
]

export function formatPrice(price: number | null): string {
  return price === null ? 'Цена будет объявлена' : `${price.toLocaleString('ru-RU')} ₸`
}

/** Этапы пути книги; current — тот, что идёт сейчас. */
export const stages = [
  { title: 'Рукопись', note: 'История пишется', current: true },
  { title: 'Редактура', note: 'Правки и корректура', current: false },
  { title: 'Обложка и вёрстка', note: 'Книга обретает облик', current: false },
  { title: 'Старт продаж', note: 'Скоро', current: false },
]
