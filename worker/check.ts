// Проверка версии фото: модель сравнивает исходное фото с новым и отвечает на вопросы из check-questions.txt.
import type { CheckAnswer } from '../src/types/studio.ts'
import questionsText from './check-questions.txt?raw'
import { MODEL, type AiBinding } from './consultant.ts'
import { PROMPT_RULES } from './rules.ts'

export const MAX_LINE = 300

export const QUESTIONS = questionsText
  .split('\n')
  .map(line => line.trim())
  .filter(line => line !== '' && !line.startsWith('#'))

// Отдельный вопрос про общие правила из rules.ts: так они попадают и в проверку.
const RULES_QUESTION = 'Общие правила для товара соблюдены?'

const SYSTEM = [
  'Ты проверяешь фото товара, сделанное нейросетью. Первая картинка — исходное фото, вторая — новая.',
  'На каждый вопрос ответь про новую картинку, при необходимости сравнивая с исходной.',
  'Всё, что просили в промпте (фон, предметы, свет, люди), добавлено намеренно и лишним не считается.',
  'answer — «да» или «нет». reason — одна короткая фраза по-русски о том, что видно на картинке.',
  '«да» значит, что по этому пункту всё хорошо. На вопрос «Лишнего нет?», когда лишнего нет, answer — «да».',
  'Если разглядеть нельзя, отвечай «нет» и напиши это в reason.',
  'Ответь только JSON вида {"answers":[{"answer":"да","reason":"..."}]}: по одному элементу на каждый вопрос, в том же порядке.',
].join(' ')

const SCHEMA = {
  type: 'object',
  properties: {
    answers: {
      type: 'array',
      items: {
        type: 'object',
        properties: { answer: { type: 'string', enum: ['да', 'нет'] }, reason: { type: 'string' } },
        required: ['answer', 'reason'],
      },
    },
  },
  required: ['answers'],
}

export function dataUri(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  const type = bytes[0] === 0x89 ? 'image/png' : 'image/jpeg'
  return `data:${type};base64,${btoa(binary)}`
}

function parseAnswers(text: string, questions: string[]): CheckAnswer[] {
  // Модель иногда оборачивает JSON в ```json или пишет слова вокруг него.
  const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)
  let answers: unknown
  try {
    answers = (JSON.parse(json) as { answers?: unknown }).answers
  } catch {
    throw new Error('модель ответила не по форме, нажмите «Проверить» ещё раз')
  }
  if (!Array.isArray(answers) || answers.length !== questions.length) {
    throw new Error('модель ответила не на все вопросы, нажмите «Проверить» ещё раз')
  }
  return questions.map((question, i) => {
    const { answer, reason } = (answers[i] ?? {}) as { answer?: unknown; reason?: unknown }
    const yes = typeof answer === 'string' ? answer.trim().toLowerCase() : ''
    if ((yes !== 'да' && yes !== 'нет') || typeof reason !== 'string') {
      throw new Error('модель ответила не по форме, нажмите «Проверить» ещё раз')
    }
    return { question, answer: yes, reason: reason.trim() }
  })
}

/** Картинки передаются частями image_url внутри сообщения, в виде data URI. */
export async function checkPhoto(
  ai: AiBinding,
  original: ArrayBuffer,
  result: ArrayBuffer,
  product: { title: string; author: string },
  prompt: string,
): Promise<CheckAnswer[]> {
  if (QUESTIONS.length === 0) throw new Error('в файле worker/check-questions.txt нет вопросов')

  const all = [...QUESTIONS, RULES_QUESTION]
  const questions = all.map((question, i) => `${i + 1}. ${question}`).join('\n')
  const output = (await ai.run(MODEL, {
    messages: [
      { role: 'system', content: SYSTEM },
      {
        role: 'user',
        content: [
          { type: 'text', text: 'Исходное фото:' },
          { type: 'image_url', image_url: { url: dataUri(original) } },
          { type: 'text', text: 'Новая картинка:' },
          { type: 'image_url', image_url: { url: dataUri(result) } },
          {
            type: 'text',
            text: `Это книга «${product.title}», автор — ${product.author}.\nПромпт, по которому сделана новая картинка: «${prompt}».\nОбщие правила для товара (их добавляли к промпту): ${PROMPT_RULES}\n\nВопросы:\n${questions}`,
          },
        ],
      },
    ],
    temperature: 0.1,
    max_completion_tokens: 200 + all.length * 150,
    chat_template_kwargs: { enable_thinking: false },
    response_format: { type: 'json_schema', json_schema: { name: 'check', schema: SCHEMA } },
  })) as { choices?: Array<{ message?: { content?: unknown } }>; response?: unknown } | null

  const content = output?.choices?.[0]?.message?.content ?? output?.response
  return parseAnswers(typeof content === 'string' ? content : JSON.stringify(content ?? ''), all)
}

const FIX_SYSTEM = [
  'You improve a prompt for an image editing model that redraws a product photo.',
  'You get the original request, the lines already added and the problems found in the last picture.',
  'Each problem is a checklist question answered "нет": a "да" answer is the goal, so the next picture must make that answer "да".',
  'Reply with exactly one short English sentence to add to the prompt so that the problems do not happen again.',
  'Say what the picture must show. Do not repeat or contradict the earlier lines. No quotes, no comments.',
].join(' ')

/** Одна строка для промпта про то, на что проверка ответила «нет». */
export async function writeFix(
  ai: AiBinding,
  promptEn: string,
  extra: string[],
  problems: Array<{ question: string; reason: string }>,
): Promise<string> {
  const output = (await ai.run(MODEL, {
    messages: [
      { role: 'system', content: FIX_SYSTEM },
      {
        role: 'user',
        content: [
          `Request: ${promptEn}`,
          `Lines already added: ${extra.join(' ') || 'none'}`,
          'Problems (question — what was seen):',
          ...problems.map(p => `- ${p.question} — ${p.reason}`),
        ].join('\n'),
      },
    ],
    temperature: 0.2,
    max_completion_tokens: 200,
    chat_template_kwargs: { enable_thinking: false },
  })) as { choices?: Array<{ message?: { content?: unknown } }>; response?: unknown } | null

  const content = output?.choices?.[0]?.message?.content ?? output?.response
  const text = typeof content === 'string' ? content.replace(/^\s*thought\b/i, '') : ''
  const line = text.trim().split('\n')[0].replace(/^["'\s-]+|["'\s]+$/g, '').slice(0, MAX_LINE)
  if (!line) throw new Error('модель не написала, что исправить')
  return line
}
