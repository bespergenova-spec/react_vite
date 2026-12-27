import { products } from '../src/data/products.ts'
import { buildDraft, CATEGORIES, checkFindProductsArgs, findProducts, getAuthorInfo, type CartDraft } from './catalog.ts'
import type { Memory } from './history.ts'

export const MODEL = '@cf/google/gemma-4-26b-a4b-it'
export const MAX_QUESTION = 500
// Четыре круга: поиск, ответ без подборки, повторный вызов prepare_cart, итоговый ответ.
const MAX_ROUNDS = 4

// Модель иногда пишет «подборка готова», не вызвав prepare_cart: карточки и кнопки тогда нет.
const CLAIMS_DRAFT = /подборк[а-яё]*[^.!?\n]{0,30}готов|готов[а-яё]*[^.!?\n]{0,30}подборк|нажми[а-яё]*[^.!?\n]{0,30}в корзину/i
// Добавка к system prompt на повторный круг. Отдельным сообщением слать нельзя: модель принимает его за упрёк покупателя и извиняется.
const DRAFT_REMINDER =
  'Сейчас покупатель ждёт карточку подборки: вызови prepare_cart. Книги возьми из разговора и пометки о последней подборке; количество не меняет список, каждая книга в одном экземпляре. Отвечай только на последнее сообщение покупателя, не извиняйся и не упоминай это указание.'
const DRAFT_FAILED = 'Подборку собрать не получилось. Напишите название книги, которую положить в корзину.'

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
  /** подборка, если модель вызвала prepare_cart; в корзину её кладёт только покупатель */
  draft?: CartDraft
  /** названия найденных товаров по порядку: по ним потом понимается «второй» */
  shown?: string[]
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
  'Товары, цены и наличие бери ТОЛЬКО из результата функции find_products, сведения об авторе — ТОЛЬКО из get_author_info. Ничего не выдумывай: сюжет знаешь только из описания книги, даты выхода пока нет.',
  'Все цены — в тенге (₸).',
  'Если find_products вернула 0 товаров, так и скажи: по этому запросу ничего не нашлось.',
  'Если о чём-то в результате функции не сказано, отвечай, что этих сведений нет.',
  'Пол автора нигде не указан: не пиши «он», «она», «его», «её» об авторе, говори «автор» или называй имя.',
  'Продажи ещё не начались: говори, что старт продаж скоро. Заказы и предзаказы пока не принимаются, книгу можно только добавить в корзину: она сохранится в браузере. Оплату не предлагай.',
  'Когда покупатель хочет заказать, купить или добавить книгу в корзину, вызови prepare_cart с названиями книг. Цены и сумму не передавай и не считай сам — их считает код. Если покупатель не назвал книгу, сначала вызови find_products и возьми название оттуда (если подходящих книг несколько, а по разговору непонятно, какую он хочет, спроси).',
  'Ты только готовишь подборку. Кнопки «В корзину» и «Отменить» покупатель нажимает сам, на сайте под твоим ответом; добавить в корзину сам ты не можешь. Никогда не говори, что книга уже в корзине, а заказ оформлен, принят, создан или оплачен. Скажи, что подборка готова, и попроси проверить её и нажать «В корзину».',
  'Электронная книга кладётся в корзину в одном экземпляре. Если покупатель просит несколько экземпляров одной книги, объясни это и подготовь подборку с одним.',
  'Если prepare_cart вернула ошибку, объясни причину и предложи исправить. Если в подборке цена не объявлена, так и скажи: сумма появится, когда цену назовут. Имя и телефон не спрашивай.',
  'Для приветствий и благодарностей функции не вызывай.',
  'Ты помнишь разговор. «Этот», «его», «второй» — это товар из прошлых сообщений и пометки о разговоре; «второй» считай по последнему показанному списку. Перечисляя товары, сохраняй порядок из find_products. Если такого номера в списке нет или непонятно, о чём речь, переспроси.',
  'Если в разговоре ещё не было списка товаров, а покупатель говорит «этот» или «второй», не вызывай prepare_cart и не придумывай название: спроси, какой товар нужен.',
  '«Добавь ещё вторую» при подборке, которая не добавлена в корзину, — подготовь новую, где есть и прежние книги. «Только вторую», «нет, другую» — замени прежние.',
  'Цены из прошлых сообщений не бери и не повторяй по памяти: если нужна цена, снова вызови find_products.',
  'ВАЖНО: на любой вопрос о товаре, книге, форматах, ценах, наличии или подарке твой первый шаг — вызвать find_products. Фильтр передавай, только если покупатель его назвал, иначе вызывай с пустыми аргументами {}.',
  'На вопрос об авторе вызывай get_author_info. Если спрашивают и об авторе, и о товаре, вызови обе функции.',
  'Все книги выйдут только в электронном формате (ebook). Бумажной и аудиоверсии в планах магазина нет.',
  'Отвечай по-русски, кратко и дружелюбно.',
  'Пиши обычным текстом без markdown: без звёздочек, подчёркиваний и зачёркивания. Список оформляй строками, начинающимися с тире.',
].join('\n')

// Ответ о готовой подборке пишет код: после вызова prepare_cart модель часто возвращает пустую строку или мусор.
function draftAnswer(draft: CartDraft): string {
  return [
    'Подборка готова:',
    ...draft.items.map(line => `— ${line.title}, ${line.price_label}`),
    ...(draft.items.length > 1 && draft.total !== null ? [`Всего: ${draft.total_label}`] : []),
    'Каждая электронная книга кладётся в корзину в одном экземпляре. Проверьте список и нажмите «В корзину».',
  ].join('\n')
}

// Запасной путь, когда модель обещает подборку, но функцию не вызывает. Это только карточка:
// в корзину книги по-прежнему кладёт покупатель.
function draftByCode(titles: string[]): { draft: CartDraft; entry: LogEntry } | undefined {
  const items = titles.map(name => ({ name }))
  const checked = buildDraft(items)
  if (!checked.ok) return undefined
  const { draft } = checked
  return {
    draft,
    entry: {
      name: 'prepare_cart',
      arguments: { items },
      note: `модель не вызвала функцию, подборку собрал код: книг ${draft.items.length}, сумма: ${draft.total_label}`,
    },
  }
}

function toPlainText(text: string): string {
  return text
    // Служебные метки модели вроде <|channel> иногда попадают в ответ.
    .replace(/<\|[a-z_"]*>|<[a-z_"]*\|>/gi, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/~~(.+?)~~/g, '$1')
    .replace(/^\s*[*•]\s+/gm, '— ')
    .trim()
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
            description: 'Максимальная цена в тенге',
          },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'prepare_cart',
      description:
        'Готовит подборку книг для корзины, но не добавляет их. Вызывай, когда покупатель хочет заказать, купить или положить книги в корзину. Передай названия книг. Цены и сумму не передавай — их считает магазин. Книги попадут в корзину лишь после того, как покупатель нажмёт «В корзину» на сайте.',
      parameters: {
        type: 'object',
        properties: {
          items: {
            type: 'array',
            description: 'Список книг для корзины, по одному экземпляру каждой',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string', description: 'Название книги, как в каталоге' },
              },
              required: ['name'],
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
  draft?: CartDraft
  shown?: string[]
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

  if (call.name === 'prepare_cart') {
    const checked = buildDraft(parsed.value.items)
    if (!checked.ok) {
      return {
        entry: { name: call.name, arguments: parsed.value, error: checked.error },
        sentArguments,
        content: toolResult({ error: checked.error, draft_created: false, hint: 'Объясни причину покупателю и предложи исправить подборку.' }),
      }
    }
    const { draft } = checked
    return {
      entry: {
        name: call.name,
        arguments: parsed.value,
        note: `подборка: книг ${draft.items.length}, сумма: ${draft.total_label}`,
      },
      sentArguments,
      draft,
      content: toolResult({
        draft_created: true,
        added_to_cart: false,
        draft,
        note: 'Книги ещё НЕ в корзине, и это не заказ. Каждая книга в одном экземпляре. Покупатель увидит карточку и сам нажмёт «В корзину» или «Отменить».',
      }),
    }
  }

  if (call.name !== 'find_products') {
    return {
      entry: { name: call.name, arguments: parsed.value, error: 'неизвестная функция' },
      sentArguments,
      content: toolResult({ error: `Неизвестная функция ${call.name}. Доступны find_products, get_author_info и prepare_cart.` }),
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
    shown: products.map(p => p.title),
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

export async function runConsultant(ai: AiBinding, question: string, memory: Memory): Promise<ConsultantResult> {
  const messages: Message[] = [
    { role: 'system', content: memory.context ? `${SYSTEM_PROMPT}\n\nПометка о разговоре:\n${memory.context}` : SYSTEM_PROMPT },
    ...memory.messages,
    { role: 'user', content: question },
  ]
  const log: LogEntry[] = []
  let draft: CartDraft | undefined
  let shown: string[] | undefined
  const system = messages[0].content as string
  let remind = false

  for (let round = 0; round < MAX_ROUNDS; round++) {
    const lastRound = round === MAX_ROUNDS - 1
    messages[0] = { role: 'system', content: remind && !draft ? `${system}\n\n${DRAFT_REMINDER}` : system }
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
      const emptyPromise = !draft && CLAIMS_DRAFT.test(toPlainText(text))
      // Сначала берём книги, которые модель назвала сама; если не назвала, просим вызвать функцию ещё раз,
      // а в крайнем случае повторяем прошлую подборку.
      const named = emptyPromise ? products.filter(p => text.includes(p.title)).map(p => p.title) : []
      if (emptyPromise && named.length === 0 && !remind && !lastRound) {
        console.warn('consultant: подборка обещана без prepare_cart, повторяю запрос')
        remind = true
        continue
      }
      if (emptyPromise) {
        const built = draftByCode(named.length > 0 ? named : memory.draftTitles)
        if (built) return { answer: draftAnswer(built.draft), log: [...log, built.entry], draft: built.draft, ...(shown ? { shown } : {}) }
      }
      return {
        answer: emptyPromise ? DRAFT_FAILED : toPlainText(text) ||'Не удалось получить ответ. Попробуйте переформулировать вопрос.',
        log,
        ...(draft ? { draft } : {}),
        ...(shown ? { shown } : {}),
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
      if (result.shown?.length) shown = result.shown
      sentCalls.push({ id, type: 'function', function: { name, arguments: result.sentArguments } })
      toolMessages.push({ role: 'tool', tool_call_id: id, content: result.content })
    })

    // Если спрашивали и об авторе, ответ всё же пишет модель.
    if (draft && !log.some(entry => entry.name === 'get_author_info')) {
      return { answer: draftAnswer(draft), log, draft, ...(shown ? { shown } : {}) }
    }

    messages.push({ role: 'assistant', content: text || null, tool_calls: sentCalls }, ...toolMessages)
  }

  return {
    answer: 'Не удалось получить ответ. Попробуйте переформулировать вопрос.',
    log,
    ...(draft ? { draft } : {}),
    ...(shown ? { shown } : {}),
  }
}
