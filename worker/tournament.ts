// Турнир картинок: правка промптов и голосование трёх зрячих моделей.
import { dataUri } from './check.ts'
import { MODEL, type AiBinding } from './consultant.ts'
import { jsonOf, textOf } from './llm.ts'

const MAX_LINE = 300

export const JUDGES = [
  MODEL,
  '@cf/meta/llama-4-scout-17b-16e-instruct',
  '@cf/meta/llama-3.2-11b-vision-instruct',
]

const image = (buffer: ArrayBuffer) => ({ type: 'image_url', image_url: { url: dataUri(buffer) } })
const text = (value: string) => ({ type: 'text', text: value })
const clip = (value: unknown) => (typeof value === 'string' ? value.trim().slice(0, MAX_LINE) : '')

async function askGemma(ai: AiBinding, system: string, content: unknown, temperature = 0.3): Promise<string> {
  return textOf(
    await ai.run(MODEL, {
      messages: [
        { role: 'system', content: system },
        { role: 'user', content },
      ],
      temperature,
      max_completion_tokens: 500,
      chat_template_kwargs: { enable_thinking: false },
    }),
  )
}

/** Ветка Б: ИИ дописывает строку к промпту ещё до первой картинки. */
export async function addDetails(ai: AiBinding, promptEn: string, subject: string): Promise<string> {
  const line = clip(
    await askGemma(
      ai,
      'You improve a prompt for an image model that makes an advertising or editorial picture. Do not rewrite the prompt. Reply with one or two short English sentences to append to it, adding concrete details: composition, background, light, camera angle. Do not contradict the prompt. Reply with these sentences only, without quotes or comments.',
      `Subject: ${subject}\nPrompt: ${promptEn}`,
      0.6,
    ),
  )
  if (!line) throw new Error('модель не дописала промпт')
  return line
}

export interface Review {
  /** модели нравится: при двух и более вариантах ветка останавливается */
  liked: boolean
  /** что не так, по-русски */
  problem: string
  /** строка, которую дописать в промпт */
  line: string
}

/** Модель смотрит на вариант, говорит, нравится ли, и предлагает следующую строку. */
export async function review(
  ai: AiBinding,
  { result, source, request, prompt }: { result: ArrayBuffer; source?: ArrayBuffer; request: string; prompt: string },
): Promise<Review> {
  const output = await askGemma(
    ai,
    [
      source
        ? 'You review an advertising photo made by an image model. The first image is the source product photo, the second is the result.'
        : 'You review an illustration made by an image model for a news item.',
      'Check: it fits the request; real-life proportions of objects, hands and furniture are correct; no broken anatomy; no invented text or lettering;',
      source ? 'the product and its lettering are the same as in the source.' : 'no real people with recognizable faces, no logos or brand marks.',
      'Set liked to true if the picture is good enough to publish as it is. Set it to false only for a clear defect from the checklist above that a customer would notice.',
      'Matters of taste, style or small details that could be a little better are not defects.',
      'In any case name the weakest point and give one short English sentence to append to the prompt to improve it. Say what the picture must show.',
      'Reply with JSON only: {"liked": true or false, "problem": "one short sentence in Russian", "line": "one English sentence"}.',
    ].join(' '),
    [
      ...(source ? [text('Source photo:'), image(source)] : []),
      text('Result:'),
      image(result),
      text(`Request: ${request}\nPrompt: ${prompt}`),
    ],
  )
  const parsed = jsonOf(output)
  const problem = clip(parsed.problem)
  const line = clip(parsed.line)
  if (typeof parsed.liked !== 'boolean' || !line) throw new Error('модель не смогла оценить вариант')
  return { liked: parsed.liked, problem, line }
}

/** Можно ли понять настоящий размер товара; если нет, какой вопрос задать владельцу. */
export async function measureSize(
  ai: AiBinding,
  source: ArrayBuffer,
  request: string,
  title: string,
): Promise<{ known: boolean; size: string; question: string }> {
  const output = await askGemma(
    ai,
    [
      'Before an advertising photo is made, decide whether the real physical size of the product is known.',
      'It is known ONLY if the request states a size in units, or the source photo shows the product next to an object of familiar size (a hand, a person, furniture, a coin, a ruler).',
      'A product alone on a plain background, a flat cover design or a drawing has no scale: known is false. Never guess the size from the kind of product.',
      'If known, size is a short English phrase such as "about 21 cm tall". If not known, question is one short question in Russian asking the shop owner for the real size of the product.',
      'Reply with JSON only: {"known": true or false, "size": "...", "question": "..."}.',
    ].join(' '),
    [text('Source photo:'), image(source), text(`Product: book "${title}"\nRequest: ${request}`)],
    0.1,
  )
  const parsed = jsonOf(output)
  const known = parsed.known === true && clip(parsed.size) !== ''
  return {
    known,
    size: known ? clip(parsed.size) : '',
    question: known ? '' : clip(parsed.question) || 'Какого размера товар на самом деле? Например: высота 21 см.',
  }
}

/** Голос по листу с номерами: Llama 3.2 принимает только одну картинку. */
export async function judge(ai: AiBinding, model: string, sheet: ArrayBuffer, count: number, request: string) {
  const question = [
    `The image is a contact sheet. The tile labelled SOURCE is the original book cover. The tiles numbered 1 to ${count} are advertising photos made from it.`,
    `The shop owner asked (in Russian): "${request}".`,
    'Choose the single best numbered photo: same book, correct lettering, true real-life proportions, the request is fulfilled, looks natural and attractive.',
    'Reply with JSON only: {"winner": number, "reason": "one short sentence in Russian"}.',
  ].join(' ')
  const picture = dataUri(sheet)
  // Llama 3.2 берёт картинку отдельным полем image, остальные — частью сообщения.
  const input = model.includes('llama-3.2')
    ? { messages: [{ role: 'user', content: question }], image: picture, max_tokens: 200, temperature: 0.1 }
    : {
        messages: [{ role: 'user', content: [text(question), { type: 'image_url', image_url: { url: picture } }] }],
        max_tokens: 200,
        temperature: 0.1,
        ...(model === MODEL && { chat_template_kwargs: { enable_thinking: false } }),
      }
  return readChoice(textOf(await ai.run(model, input)), count)
}

function readChoice(output: string, count: number): { winner: number; reason: string } {
  const parsed = jsonOf(output)
  const winner = Number(parsed.winner ?? /(?:winner|победител\S*)\D{0,12}(\d+)/i.exec(output)?.[1])
  if (!Number.isInteger(winner) || winner < 1 || winner > count) {
    throw new Error(`модель не назвала номер: ${output.slice(0, 120)}`)
  }
  const reason = typeof parsed.reason === 'string' ? parsed.reason : output
  return { winner, reason: reason.trim().slice(0, MAX_LINE) }
}

/**
 * Голос без исходного фото и без листа (для новостей, на сервере). Модель получает все картинки сразу,
 * а если не умеет, ставит оценку каждой по очереди и выбирает лучшую.
 */
export async function judgeImages(ai: AiBinding, model: string, images: ArrayBuffer[], topic: string) {
  const criteria = `News: "${topic}". A good illustration fits the news, has no text, no logos, no recognizable real people, keeps true proportions and looks attractive.`
  const extra = model === MODEL ? { chat_template_kwargs: { enable_thinking: false } } : {}

  if (!model.includes('llama-3.2')) {
    try {
      const content = images.flatMap((buffer, i) => [text(`Image ${i + 1}:`), image(buffer)])
      content.push(
        text(`${criteria} Choose the single best image. Reply with JSON only: {"winner": number from 1 to ${images.length}, "reason": "one short sentence in Russian"}.`),
      )
      const output = await ai.run(model, { messages: [{ role: 'user', content }], max_tokens: 200, temperature: 0.1, ...extra })
      return readChoice(textOf(output), images.length)
    } catch (error) {
      console.error('judge all at once failed', model, error)
    }
  }

  const question = `${criteria} Rate this illustration from 1 to 100. Reply with JSON only: {"score": number, "reason": "one short sentence in Russian"}.`
  let best = { winner: 0, score: -1, reason: '' }
  for (const [i, buffer] of images.entries()) {
    const input = model.includes('llama-3.2')
      ? { messages: [{ role: 'user', content: question }], image: dataUri(buffer), max_tokens: 120, temperature: 0.1 }
      : { messages: [{ role: 'user', content: [text(question), image(buffer)] }], max_tokens: 120, temperature: 0.1, ...extra }
    const output = textOf(await ai.run(model, input))
    const parsed = jsonOf(output)
    const score = Number(parsed.score ?? /\d+/.exec(output)?.[0])
    if (Number.isFinite(score) && score > best.score) {
      best = { winner: i + 1, score, reason: String(parsed.reason ?? output).trim().slice(0, MAX_LINE) }
    }
  }
  if (!best.winner) throw new Error('модель не поставила ни одной оценки')
  return { winner: best.winner, reason: `${best.reason} (оценка ${best.score} из 100)` }
}
