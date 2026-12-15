import type { ConsultantResponse, ToolLogEntry } from '../src/types'
import { FIND_PRODUCTS_TOOL, findProducts, validateArgs } from './catalog'

export const MODEL = '@cf/google/gemma-4-26b-a4b-it'
export const MAX_QUESTION_LENGTH = 500
const MAX_TOOL_ROUNDS = 3

const SYSTEM_PROMPT = `Ты консультант интернет-магазина «Знания»: книги, онлайн-курсы и тренинги. Отвечай по-русски, коротко и дружелюбно.
Правила:
- Названия, авторов, цены, характеристики и наличие товаров бери ТОЛЬКО из результата функции find_products. Ничего не придумывай и не называй товары или цены по памяти.
- Если функция вернула пустой список, так и скажи: в каталоге по этому запросу ничего не нашлось. Предложи изменить категорию или бюджет.
- Отдельных данных о наличии нет: всё, что вернула функция, есть в каталоге.
- Если функция вернула ошибку, исправь аргументы и вызови её ещё раз либо честно скажи, что не смог выполнить поиск.
- На приветствия и вопросы не о товарах отвечай без функции.
- Цены указывай в рублях.`

type Message = Record<string, unknown>

interface ToolCall {
  id: string
  name: string
  /** Аргументы в том виде, в каком их прислала модель. */
  rawArguments: string
}

export class ModelError extends Error {}

/** Приводит ответ Workers AI (формат OpenAI или старый формат) к одному виду. */
function readAssistantMessage(output: unknown): { content: string; toolCalls: ToolCall[] } {
  const out = (output ?? {}) as Record<string, any>
  const msg: Record<string, any> = out.choices?.[0]?.message ?? out

  const content = typeof msg.content === 'string' ? msg.content : typeof msg.response === 'string' ? msg.response : ''

  const toolCalls: ToolCall[] = []
  const rawCalls: unknown[] = Array.isArray(msg.tool_calls) ? msg.tool_calls : []
  rawCalls.forEach((c, i) => {
    const call = c as Record<string, any>
    const fn = call.function ?? call
    if (typeof fn?.name !== 'string') return
    const args = fn.arguments
    toolCalls.push({
      id: typeof call.id === 'string' && call.id ? call.id : `call_${i}`,
      name: fn.name,
      rawArguments: typeof args === 'string' ? args : args === undefined ? '' : JSON.stringify(args),
    })
  })

  return { content, toolCalls }
}

/** Разбирает строку с аргументами. Пустая строка = вызов без аргументов. */
function parseJsonObject(raw: string): { ok: true; value: Record<string, unknown> } | { ok: false; error: string } {
  if (raw.trim() === '') return { ok: true, value: {} }
  try {
    const value: unknown = JSON.parse(raw)
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      return { ok: false, error: 'аргументы должны быть JSON-объектом' }
    }
    return { ok: true, value: value as Record<string, unknown> }
  } catch (e) {
    return { ok: false, error: `аргументы не читаются как JSON (${e instanceof Error ? e.message : 'ошибка разбора'})` }
  }
}

/** Выполняет один вызов функции. Возвращает то, что уйдёт модели, и запись для журнала. */
function runToolCall(call: ToolCall): {
  sentArguments: string
  result: unknown
  log: ToolLogEntry
} {
  if (call.name !== FIND_PRODUCTS_TOOL.function.name) {
    return {
      sentArguments: '{}',
      result: { error: `Неизвестная функция ${call.name}. Доступна только find_products.` },
      log: { name: call.name, arguments: {}, resultCount: 0, error: 'неизвестная функция' },
    }
  }

  const parsed = parseJsonObject(call.rawArguments)
  if (!parsed.ok) {
    // Нечитаемые аргументы модели не возвращаем: подменяем на {} и сообщаем об ошибке.
    return {
      sentArguments: '{}',
      result: { error: `Ошибка: ${parsed.error}. Вызов не выполнен. Повтори вызов с корректным JSON-объектом.` },
      log: { name: call.name, arguments: {}, resultCount: 0, error: parsed.error },
    }
  }

  const checked = validateArgs(parsed.value)
  if (!checked.ok) {
    return {
      sentArguments: call.rawArguments,
      result: { error: `Ошибка: ${checked.error}. Вызов не выполнен. Повтори вызов с корректными аргументами.` },
      log: { name: call.name, arguments: parsed.value, resultCount: 0, error: checked.error },
    }
  }

  const found = findProducts(checked.filters)
  return {
    sentArguments: call.rawArguments,
    result: { найдено: found.length, товары: found },
    log: { name: call.name, arguments: parsed.value, resultCount: found.length },
  }
}

export async function askConsultant(ai: Ai, question: string): Promise<ConsultantResponse> {
  const messages: Message[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: question },
  ]
  const log: ToolLogEntry[] = []

  async function callModel(withTools: boolean) {
    try {
      const output = await ai.run(MODEL, {
        messages,
        ...(withTools ? { tools: [FIND_PRODUCTS_TOOL], tool_choice: 'auto' } : {}),
        temperature: 0.2,
        max_tokens: 800,
        chat_template_kwargs: { enable_thinking: false },
      } as never)
      return readAssistantMessage(output)
    } catch (e) {
      throw new ModelError(e instanceof Error ? e.message : String(e))
    }
  }

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const reply = await callModel(true)

    if (reply.toolCalls.length === 0) {
      return { answer: reply.content.trim() || 'Не удалось сформировать ответ. Попробуйте переформулировать вопрос.', log }
    }

    const executed = reply.toolCalls.map(call => ({ call, ...runToolCall(call) }))

    messages.push({
      role: 'assistant',
      content: reply.content || null,
      tool_calls: executed.map(({ call, sentArguments }) => ({
        id: call.id,
        type: 'function',
        function: { name: call.name, arguments: sentArguments },
      })),
    })
    for (const { call, result, log: entry } of executed) {
      messages.push({ role: 'tool', tool_call_id: call.id, content: JSON.stringify(result) })
      log.push(entry)
    }
  }

  // Лимит вызовов исчерпан: просим ответить по уже полученным данным, без функций.
  const last = await callModel(false)
  return { answer: last.content.trim() || 'Не удалось сформировать ответ. Попробуйте переформулировать вопрос.', log }
}
