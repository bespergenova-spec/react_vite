// Проверка версии фото: модель сравнивает исходное фото с новым и отвечает на вопросы из check-questions.txt.
import type { CheckAnswer } from '../src/types/studio.ts'
import questionsText from './check-questions.txt?raw'
import { MODEL, type AiBinding } from './consultant.ts'

export const QUESTIONS = questionsText
  .split('\n')
  .map(line => line.trim())
  .filter(line => line !== '' && !line.startsWith('#'))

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

function dataUri(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  const type = bytes[0] === 0x89 ? 'image/png' : 'image/jpeg'
  return `data:${type};base64,${btoa(binary)}`
}

function parseAnswers(text: string): CheckAnswer[] {
  // Модель иногда оборачивает JSON в ```json или пишет слова вокруг него.
  const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)
  let answers: unknown
  try {
    answers = (JSON.parse(json) as { answers?: unknown }).answers
  } catch {
    throw new Error('модель ответила не по форме, нажмите «Проверить» ещё раз')
  }
  if (!Array.isArray(answers) || answers.length !== QUESTIONS.length) {
    throw new Error('модель ответила не на все вопросы, нажмите «Проверить» ещё раз')
  }
  return QUESTIONS.map((question, i) => {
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

  const questions = QUESTIONS.map((question, i) => `${i + 1}. ${question}`).join('\n')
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
            text: `Это книга «${product.title}», автор — ${product.author}.\nПромпт, по которому сделана новая картинка: «${prompt}».\n\nВопросы:\n${questions}`,
          },
        ],
      },
    ],
    temperature: 0.1,
    max_completion_tokens: 200 + QUESTIONS.length * 150,
    chat_template_kwargs: { enable_thinking: false },
    response_format: { type: 'json_schema', json_schema: { name: 'check', schema: SCHEMA } },
  })) as { choices?: Array<{ message?: { content?: unknown } }>; response?: unknown } | null

  const content = output?.choices?.[0]?.message?.content ?? output?.response
  return parseAnswers(typeof content === 'string' ? content : JSON.stringify(content ?? ''))
}
