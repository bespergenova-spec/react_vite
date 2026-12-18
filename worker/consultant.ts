import { buildDraft, CATEGORIES, checkFindProductsArgs, findProducts, getAuthorInfo, MAX_PER_ORDER, type OrderDraft } from './catalog.ts'

export const MODEL = '@cf/google/gemma-4-26b-a4b-it'
export const MAX_QUESTION = 500
const MAX_ROUNDS = 3

export interface AiBinding {
  run(model: string, input: unknown): Promise<unknown>
}

export interface LogEntry {
  name: string
  arguments: Record<string, unknown>
  /** сколько товаров вернул код; только у find_products */
  count?: number
  /** короткий итог вызова, если он не сводится к числу товаров */
  note?: string
  error?: string
}

export interface ConsultantResult {
  answer: string
  log: LogEntry[]
  /** черновик заказа, если модель вызвала prepare_order; сам заказ не создан */
  draft?: OrderDraft
}

interface ToolCall {
  id: string
  type: 'function'
  function: { name: string; arguments: string }
}

type Message =
  | { role: 'system' | 'user'; content: string }
  | { role: 'assistant'; content: string | null; tool_calls?: ToolCall[] }
  | { role: 'tool'; tool_call_id: string; content: string }

const SYSTEM_PROMPT = [
  'Ты консультант интернет-магазина «Книжная лавка Балнур»: здесь будут продаваться фэнтези-книги автора по имени Балнур Есперген.',
  'Товары, цены и наличие бери ТОЛЬКО из результата функции find_products, сведения об авторе — ТОЛЬКО из get_author_info. Ничего не выдумывай: сюжета, героев и даты выхода пока нет.',
  'Если find_products вернула 0 товаров, так и скажи: по этому запросу ничего не нашлось.',
  'Если о чём-то в результате функции не сказано, отвечай, что этих сведений нет.',
  'Пол автора нигде не указан: не пиши «он», «она», «его», «её» об авторе, говори «автор» или называй имя.',
  'Продажи ещё не начались: говори, что старт продаж скоро, а заказ сейчас — предзаказ. Оплату не предлагай.',
  'Когда покупатель хочет заказать или купить, вызови prepare_order: название товара и количество. Цены и сумму не передавай и не считай сам — их считает код. Если покупатель не назвал книгу, сначала вызови find_products и возьми название оттуда (товар в каталоге один — не переспрашивай название). Если количество не названо, считай, что 1.',
  'Ты только готовишь черновик. Кнопки «Подтвердить» и «Отменить» покупатель нажимает сам, на сайте под твоим ответом; функции подтверждения у тебя нет. Никогда не говори, что заказ оформлен, принят, создан или оплачен. Скажи, что черновик готов, и попроси проверить его и нажать «Подтвердить».',
  `Правило лавки: в одном заказе не больше ${MAX_PER_ORDER} штук. Если покупатель просит больше, не вызывай функцию и объясни правило; называй только число ${MAX_PER_ORDER}, других лимитов не упоминай.`,
  'Если prepare_order вернула ошибку, объясни причину и предложи исправить. Если в черновике цена не объявлена, так и скажи: сумма появится, когда цену назовут. Имя и телефон не спрашивай.',
  'Для приветствий и благодарностей функции не вызывай.',
  'ВАЖНО: на любой вопрос о товаре, книге, форматах, ценах, наличии или подарке твой первый шаг — вызвать find_products. Фильтр передавай, только если покупатель его назвал, иначе вызывай с пустыми аргументами {}.',
  'На вопрос об авторе вызывай get_author_info. Если спрашивают и об авторе, и о товаре, вызови обе функции.',
  'Книга выйдет только в электронном формате (ebook). Бумажной и аудиоверсии в планах магазина нет.',
  'Отвечай по-русски, кратко и дружелюбно.',
  'Пиши обычным текстом без markdown: без звёздочек, подчёркиваний и зачёркивания. Список оформляй строками, начинающимися с тире.',
].join('\n')

function toPlainText(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/~~(.+?)~~/g, '$1')
    .replace(/^\s*[*•]\s+/gm, '— ')
}

const TOOLS = [
  {
    type: 'function',
    function: {
      name: 'find_products',
      description:
        'Ищет товары в каталоге магазина. Вызывай всегда, когда покупатель спрашивает о товарах, ценах, наличии или подарке. Не вызывай для приветствий. Оба фильтра необязательны: без них вернёт весь каталог',
      parameters: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            enum: [...CATEGORIES],
            description: 'Категория: ebook — электронные книги',
          },
          max_price: {
            type: 'number',
            description: 'Максимальная цена в рублях',
          },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'prepare_order',
      description:
        'Готовит черновик заказа, но не оформляет его. Вызывай, когда покупатель хочет заказать или купить товары. Передай список товаров: название и количество. Цены и сумму не передавай — их считает магазин. Возвращает только черновик: заказ создаётся лишь после того, как покупатель нажмёт «Подтвердить» на сайте.',
      parameters: {
        type: 'object',
        properties: {
          items: {
            type: 'array',
            description: 'Список товаров заказа',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string', description: 'Название товара, как в каталоге' },
                quantity: { type: 'integer', minimum: 1, maximum: MAX_PER_ORDER, description: `Количество, целое число от 1; в одном заказе всего не больше ${MAX_PER_ORDER} штук` },
              },
              required: ['name', 'quantity'],
            },
          },
        },
        required: ['items'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_author_info',
      description:
        'Возвращает сведения об авторе книг лавки: имя, над чем идёт работа и на каком этапе рукопись. Вызывай, когда покупатель спрашивает об авторе: кто написал книгу, что известно об авторе, что пишется сейчас. Не вызывай для приветствий и для вопросов только о ценах, форматах, наличии или подарке — для них есть find_products. Аргументов нет',
      parameters: { type: 'object', properties: {} },
    },
  },
]

type ParsedArguments =
  | { ok: true; value: Record<string, unknown> }
  | { ok: false }

function parseArguments(raw: unknown): ParsedArguments {
  let value: unknown = raw
  if (typeof raw === 'string') {
    try {
      value = JSON.parse(raw)
    } catch {
      return { ok: false }
    }
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return { ok: false }
  return { ok: true, value: value as Record<string, unknown> }
}

function toolResult(payload: unknown): string {
  return JSON.stringify(payload)
}

function runToolCall(call: { name: string; arguments: unknown }): {
  entry: LogEntry
  sentArguments: string
  content: string
  draft?: OrderDraft
} {
  const parsed = parseArguments(call.arguments)

  if (!parsed.ok) {
    return {
      entry: { name: call.name, arguments: {}, error: 'аргументы не читаются как JSON, заменены на {}' },
      sentArguments: '{}',
      content: toolResult({
        error: 'Аргументы не читаются как JSON и были заменены на {}. Повтори вызов с корректным JSON-объектом.',
      }),
    }
  }

  const sentArguments = JSON.stringify(parsed.value)

  if (call.name === 'get_author_info') {
    return {
      entry: { name: call.name, arguments: parsed.value },
      sentArguments,
      content: toolResult(getAuthorInfo()),
    }
  }

  if (call.name === 'prepare_order') {
    const checked = buildDraft(parsed.value.items)
    if (!checked.ok) {
      return {
        entry: { name: call.name, arguments: parsed.value, error: checked.error },
        sentArguments,
        content: toolResult({ error: checked.error, draft_created: false, hint: 'Объясни причину покупателю и предложи исправить заказ.' }),
      }
    }
    const { draft } = checked
    return {
      entry: {
        name: call.name,
        arguments: parsed.value,
        note: `черновик: позиций ${draft.items.length}, штук ${draft.total_quantity}, сумма: ${draft.total_label}`,
      },
      sentArguments,
      draft,
      content: toolResult({
        draft_created: true,
        order_created: false,
        draft,
        note: 'Это только черновик, заказ НЕ оформлен. Покупатель увидит карточку и сам нажмёт «Подтвердить» или «Отменить».',
      }),
    }
  }

  if (call.name !== 'find_products') {
    return {
      entry: { name: call.name, arguments: parsed.value, error: 'неизвестная функция' },
      sentArguments,
      content: toolResult({ error: `Неизвестная функция ${call.name}. Доступны find_products, get_author_info и prepare_order.` }),
    }
  }

  const checked = checkFindProductsArgs(parsed.value)
  if (!checked.ok) {
    return {
      entry: { name: call.name, arguments: parsed.value, error: checked.error },
      sentArguments,
      content: toolResult({ error: checked.error }),
    }
  }

  const products = findProducts(checked.args)
  return {
    entry: { name: call.name, arguments: parsed.value, count: products.length },
    sentArguments,
    content: toolResult({ count: products.length, products }),
  }
}

interface ModelMessage {
  content?: unknown
  tool_calls?: Array<{ id?: unknown; function?: { name?: unknown; arguments?: unknown } }>
}

function readModelMessage(output: unknown): ModelMessage {
  const out = output as { choices?: Array<{ message?: ModelMessage }>; response?: unknown } | null
  const message = out?.choices?.[0]?.message
  if (message) return message
  return { content: typeof out?.response === 'string' ? out.response : '' }
}

export async function runConsultant(ai: AiBinding, question: string): Promise<ConsultantResult> {
  const messages: Message[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: question },
  ]
  const log: LogEntry[] = []
  let draft: OrderDraft | undefined

  for (let round = 0; round < MAX_ROUNDS; round++) {
    const lastRound = round === MAX_ROUNDS - 1
    const output = await ai.run(MODEL, {
      messages,
      ...(lastRound ? {} : { tools: TOOLS }),
      temperature: 0.3,
      max_completion_tokens: 800,
      chat_template_kwargs: { enable_thinking: false },
    })

    const message = readModelMessage(output)
    const rawCalls = lastRound ? [] : (message.tool_calls ?? [])
    const text = typeof message.content === 'string' ? message.content.trim() : ''

    if (rawCalls.length === 0) {
      return {
        answer: toPlainText(text) || 'Не удалось получить ответ. Попробуйте переформулировать вопрос.',
        log,
        ...(draft ? { draft } : {}),
      }
    }

    const sentCalls: ToolCall[] = []
    const toolMessages: Message[] = []

    rawCalls.forEach((raw, index) => {
      const id = typeof raw.id === 'string' && raw.id ? raw.id : `call_${round}_${index}`
      const name = typeof raw.function?.name === 'string' ? raw.function.name : 'unknown'
      const result = runToolCall({ name, arguments: raw.function?.arguments })
      log.push(result.entry)
      if (result.draft) draft = result.draft
      sentCalls.push({ id, type: 'function', function: { name, arguments: result.sentArguments } })
      toolMessages.push({ role: 'tool', tool_call_id: id, content: result.content })
    })

    messages.push({ role: 'assistant', content: text || null, tool_calls: sentCalls }, ...toolMessages)
  }

  return {
    answer: 'Не удалось получить ответ. Попробуйте переформулировать вопрос.',
    log,
    ...(draft ? { draft } : {}),
  }
}
