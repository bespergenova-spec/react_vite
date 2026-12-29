// Читает ленты и страницы статей. Всё, что приходит с чужих сайтов, — только данные для пересказа.
import type { Candidate } from '../../src/types/news.ts'

const AGENT = 'BalnurBooksNews/1.0'
const MAX_AGE_DAYS = 7
const MAX_SOURCE_TEXT = 6000

const ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', laquo: '«', raquo: '»',
  mdash: '—', ndash: '–', hellip: '…', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”',
}

function decode(value: string): string {
  return value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] !== '#') return ENTITIES[code.toLowerCase()] ?? match
    const point = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1))
    return point <= 0x10ffff ? String.fromCodePoint(point) : match
  })
}

/** Из HTML (в том числе закодированного внутри ленты) — в простой текст. */
export function plain(html: string): string {
  return decode(decode(html.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')).replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
}

const tag = (block: string, name: string) =>
  new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i').exec(block)?.[1] ?? ''

export interface FeedEntry extends Candidate {
  /** полный текст из ленты, если сайт его отдаёт */
  body: string
}

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url, { headers: { 'User-Agent': AGENT }, signal: AbortSignal.timeout(20_000) })
  if (!response.ok) throw new Error(`сайт ответил ${response.status}`)
  return (await response.text()).slice(0, 2_000_000)
}

/** Свежие записи одной ленты, новые сверху. */
export async function readFeed(source: { name: string; url: string }, now = Date.now()): Promise<FeedEntry[]> {
  const xml = await fetchText(source.url)
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/g) ?? []
  if (!blocks.length) throw new Error('в ленте нет записей')
  return blocks
    .map(block => {
      const link = plain(tag(block, 'link')) || decode(/<link[^>]*href="([^"]+)"/i.exec(block)?.[1] ?? '')
      const date = new Date(plain(tag(block, 'pubDate') || tag(block, 'published') || tag(block, 'updated')))
      const description = plain(tag(block, 'description') || tag(block, 'summary'))
      const full = plain(tag(block, 'content:encoded') || tag(block, 'content'))
      return {
        title: plain(tag(block, 'title')).slice(0, 200),
        summary: (description || full).slice(0, 300),
        body: (full.length > description.length ? full : description).slice(0, MAX_SOURCE_TEXT),
        link,
        source: source.name,
        date: Number.isNaN(date.getTime()) ? '' : date.toISOString(),
      }
    })
    .filter(entry => {
      const age = (now - Date.parse(entry.date)) / 86_400_000
      return entry.title && /^https?:\/\//.test(entry.link) && age <= MAX_AGE_DAYS
    })
    .sort((a, b) => b.date.localeCompare(a.date))
}

/** Текст статьи: абзацы из <article>, а если страница не читается, то то, что было в ленте. */
export async function readArticle(entry: FeedEntry): Promise<string> {
  let page = ''
  try {
    page = await fetchText(entry.link)
  } catch (error) {
    console.error('article failed', entry.link, error)
  }
  const clean = page.replace(/<(script|style|nav|header|footer|aside|form|noscript|figure)[\s>][\s\S]*?<\/\1>/gi, ' ')
  const main = /<article[\s>][\s\S]*?<\/article>/i.exec(clean)?.[0] ?? clean
  // Мир фантастики кладёт текст не в абзацы, а в эти блоки.
  const blocks = [...page.matchAll(/class="news-html__content">([\s\S]*?)<!----><\/div>/g)].map(match => plain(match[1]))
  const paragraphs = blocks.length ? blocks : (main.match(/<p[\s>][\s\S]*?<\/p>/gi) ?? []).map(plain).filter(p => p.length > 40)
  const text = paragraphs.join('\n').slice(0, MAX_SOURCE_TEXT)
  return text.length > entry.body.length ? text : entry.body
}
