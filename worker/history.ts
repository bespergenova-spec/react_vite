// Память разговора. Переписку хранит браузер и присылает с каждым вопросом,
// поэтому всему присланному здесь не доверяем и проверяем заново.
import { products } from '../src/data/products.ts'

/** Сколько прошлых сообщений видит модель (вопросы и ответы вместе). */
export const HISTORY_LIMIT = 10
const MAX_HISTORY_CONTENT = 2000

export type DraftState = 'open' | 'added' | 'cancelled'

export interface HistoryMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface Memory {
  messages: HistoryMessage[]
  /** пометка для system prompt: что «этот» и «второй»; цен в ней нет */
  context: string
  /** книги последней неотменённой подборки */
  draftTitles: string[]
}

// Суммы в прошлых ответах: «1 900 ₸», «300 тг», «2000 тенге», а также рубли.
const PRICE = /\d(?:[\d\s.,]*\d)?\s*(?:₸|тенге|тг(?![а-яё])\.?|₽|руб(?:л[а-яё]*|\.)?|р\.(?![а-яё]))/gi

/** Цены из памяти не берутся: модель получает прошлые ответы без сумм. */
export function hidePrices(text: string): string {
  return text.replace(PRICE, '(цену узнай через find_products)')
}

// Только названия из каталога: произвольный текст клиента в system prompt не попадает.
function catalogTitle(value: unknown): string | undefined {
  return products.find(p => p.title === value)?.title
}

function shownTitles(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value
    .slice(0, 20)
    .map(catalogTitle)
    .filter(title => title !== undefined)
}

const DRAFT_STATES: Record<DraftState, string> = {
  open: 'ещё не добавлена в корзину',
  added: 'покупатель добавил её в корзину кнопкой',
  cancelled: 'покупатель отменил её кнопкой',
}

function draftTitles(value: unknown): string[] {
  const draft = value as { items?: unknown; state?: unknown } | null | undefined
  if (!draft || !Array.isArray(draft.items) || draft.state === 'cancelled') return []
  return shownTitles(draft.items.map(item => (item as { name?: unknown } | null)?.name))
}

function draftNote(value: unknown): string | undefined {
  const draft = value as { items?: unknown; state?: unknown } | null | undefined
  if (!draft || !Array.isArray(draft.items)) return undefined

  const lines = draft.items.slice(0, 20).flatMap(item => {
    const title = catalogTitle((item as { name?: unknown } | null)?.name)
    return title ? [`«${title}»`] : []
  })
  if (lines.length === 0) return undefined

  const state = DRAFT_STATES[draft.state as DraftState] ?? DRAFT_STATES.open
  return `Последняя подборка для корзины (${state}): ${lines.join('; ')}.`
}

/** Берёт из присланной переписки последние сообщения и собирает пометку о товарах. */
export function readMemory(raw: unknown): Memory {
  if (!Array.isArray(raw)) return { messages: [], context: '', draftTitles: [] }

  const messages: HistoryMessage[] = []
  let shown: string[] = []
  let draft: string | undefined
  let drafted: string[] = []

  for (const entry of raw.slice(-HISTORY_LIMIT)) {
    const { role, content, shown: titles, draft: sentDraft } = (entry ?? {}) as Record<string, unknown>
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') continue

    const text = content.slice(0, MAX_HISTORY_CONTENT)
    if (role === 'user') {
      messages.push({ role, content: text })
      continue
    }
    messages.push({ role, content: hidePrices(text) })
    const list = shownTitles(titles)
    if (list.length > 0) shown = list
    draft = draftNote(sentDraft) ?? draft
    if (sentDraft) drafted = draftTitles(sentDraft)
  }

  const notes = [
    shown.length > 0
      ? `Последний показанный покупателю список по порядку: ${shown.map((title, i) => `${i + 1}) «${title}»`).join(', ')}.`
      : undefined,
    draft,
  ].filter(note => note !== undefined)

  return { messages, context: notes.join('\n'), draftTitles: drafted }
}
