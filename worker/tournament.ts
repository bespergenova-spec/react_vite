// Турнир картинок: правка промптов и голосование трёх зрячих моделей.
import { dataUri, QUESTIONS } from './check.ts'
import { MODEL, type AiBinding } from './consultant.ts'
import { PROMPT_RULES } from './rules.ts'

const MAX_TEXT = 700

export const JUDGES = [
  MODEL,
  '@cf/meta/llama-4-scout-17b-16e-instruct',
  '@cf/meta/llama-3.2-11b-vision-instruct',
]

type Output = { choices?: Array<{ message?: { content?: unknown } }>; response?: unknown } | null

function textOf(output: unknown): string {
  const value = (output as Output)?.choices?.[0]?.message?.content ?? (output as Output)?.response
  if (typeof value === 'string') return value.replace(/^\s*thought\b/i, '').trim()
  return value ? JSON.stringify(value) : ''
}

function jsonOf(text: string): Record<string, unknown> {
  try {
    return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)) as Record<string, unknown>
  } catch {
    return {}
  }
}

/** Ветка Б: ИИ улучшает промпт ещё до первой картинки. */
export async function rewritePrompt(ai: AiBinding, promptEn: string, title: string): Promise<string> {
  const output = await ai.run(MODEL, {
    messages: [
      {
        role: 'system',
        content:
          'You improve a prompt for an image editing model that turns a book cover photo into an advertising photo. Keep the request of the shop owner, add concrete details: composition, place of the book, background, light, camera angle. Reply with the improved English prompt only, at most 3 sentences, without quotes or comments.',
      },
      { role: 'user', content: `Book: ${title}\nRequest: ${promptEn}` },
    ],
    temperature: 0.6,
    max_completion_tokens: 300,
    chat_template_kwargs: { enable_thinking: false },
  })
  const text = textOf(output).slice(0, MAX_TEXT)
  if (!text) throw new Error('модель не написала промпт')
  return text
}

/** Следующий вариант ветки: модель смотрит на картинку, называет проблему и переписывает промпт. */
export async function improvePrompt(
  ai: AiBinding,
  original: ArrayBuffer,
  result: ArrayBuffer,
  request: string,
  promptEn: string,
): Promise<{ problem: string; promptEn: string }> {
  const output = await ai.run(MODEL, {
    messages: [
      {
        role: 'system',
        content: [
          'You review an advertising photo made by an image editing model. The first image is the source product photo, the second is the result.',
          'Find the most important thing that is wrong or weak in the result and rewrite the prompt to fix it. Keep the request of the shop owner.',
          'The general rules are appended automatically, do not copy them into the prompt.',
          'Reply with JSON only: {"problem":"one short sentence in Russian","prompt":"new English prompt, at most 3 sentences"}.',
        ].join(' '),
      },
      {
        role: 'user',
        content: [
          { type: 'text', text: 'Source photo:' },
          { type: 'image_url', image_url: { url: dataUri(original) } },
          { type: 'text', text: 'Result:' },
          { type: 'image_url', image_url: { url: dataUri(result) } },
          {
            type: 'text',
            text: `Owner request: ${request}\nCurrent prompt: ${promptEn}\nGeneral rules: ${PROMPT_RULES}\nChecklist: ${QUESTIONS.join(' ')}`,
          },
        ],
      },
    ],
    temperature: 0.4,
    max_completion_tokens: 500,
    chat_template_kwargs: { enable_thinking: false },
  })
  const { problem, prompt } = jsonOf(textOf(output))
  if (typeof problem !== 'string' || typeof prompt !== 'string' || !prompt.trim()) {
    throw new Error('модель не смогла поправить промпт')
  }
  return { problem: problem.trim().slice(0, MAX_TEXT), promptEn: prompt.trim().slice(0, MAX_TEXT) }
}

/** Все варианты лежат на одном листе с номерами: Llama 3.2 принимает только одну картинку. */
export async function judge(ai: AiBinding, model: string, sheet: ArrayBuffer, count: number, request: string) {
  const question = [
    `The image is a contact sheet. The tile labelled SOURCE is the original book cover. The tiles numbered 1 to ${count} are advertising photos made from it.`,
    `The shop owner asked (in Russian): "${request}".`,
    'Choose the single best numbered photo: same book, correct lettering, the request is fulfilled, looks natural and attractive.',
    'Reply with JSON only: {"winner": number, "reason": "one short sentence in Russian"}.',
  ].join(' ')
  const image = dataUri(sheet)
  // Llama 3.2 берёт картинку отдельным полем image, остальные — частью сообщения.
  const input = model.includes('llama-3.2')
    ? { messages: [{ role: 'user', content: question }], image, max_tokens: 200, temperature: 0.1 }
    : {
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: question },
              { type: 'image_url', image_url: { url: image } },
            ],
          },
        ],
        max_tokens: 200,
        temperature: 0.1,
        ...(model === MODEL && { chat_template_kwargs: { enable_thinking: false } }),
      }

  const text = textOf(await ai.run(model, input))
  const parsed = jsonOf(text)
  const winner = Number(parsed.winner ?? /(?:winner|победител\S*)\D{0,12}(\d+)/i.exec(text)?.[1])
  if (!Number.isInteger(winner) || winner < 1 || winner > count) {
    throw new Error(`модель не назвала номер: ${text.slice(0, 120)}`)
  }
  const reason = typeof parsed.reason === 'string' ? parsed.reason : text
  return { winner, reason: reason.trim().slice(0, 300) }
}
