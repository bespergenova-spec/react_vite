import { useCallback, useEffect, useRef, useState } from 'react'
import { Loader2, RotateCcw, Sparkles } from 'lucide-react'
import CartDraftCard, { type CartDraft, type DraftStatus } from '@/components/CartDraftCard'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { formatLabels, formatPrice, products } from '../data/products'

const MAX_QUESTION = 500
const TIMEOUT_MS = 45_000
// Сколько последних сообщений уходит консультанту; сервер режет так же.
const HISTORY_LIMIT = 10
// Переписка лежит в браузере покупателя, пока не нажат «Новый разговор».
const STORAGE_KEY = 'consultant-chat'

const examples = [
  'Кто автор книги?',
  'В каком формате она выйдет?',
  'Когда начнутся продажи?',
]

interface LogEntry {
  name: string
  arguments: Record<string, unknown>
  count?: number
  note?: string
  error?: string
}

interface ConsultantResult {
  answer: string
  log: LogEntry[]
  draft?: CartDraft
  shown?: string[]
}

type ChatMessage =
  | { role: 'user'; text: string }
  | { role: 'assistant'; result: ConsultantResult; draftStatus: DraftStatus }

function toHistory(message: ChatMessage) {
  if (message.role === 'user') return { role: message.role, content: message.text }

  const { result, draftStatus } = message
  const state = draftStatus === 'draft' ? 'open' : draftStatus
  return {
    role: message.role,
    content: result.answer.slice(0, 2000),
    shown: result.shown,
    draft: result.draft && {
      state,
      items: result.draft.items.map(line => ({ name: line.title })),
    },
  }
}

/** Цены в сохранённой подборке могли устареть, поэтому берём их из каталога заново. */
function refreshDraft(draft: CartDraft): CartDraft | undefined {
  const found = draft.items.flatMap(line => products.filter(p => p.id === line.id))
  // Книги больше нет в каталоге: такую подборку не показываем.
  if (found.length === 0 || found.length !== draft.items.length) return undefined

  const total = found.some(p => p.price === null) ? null : found.reduce((sum, p) => sum + (p.price ?? 0), 0)
  return {
    items: found.map(p => ({ id: p.id, title: p.title, format: formatLabels[p.format], price_label: formatPrice(p.price) })),
    total,
    total_label: formatPrice(total),
  }
}

function loadChat(): { messages: ChatMessage[]; question: string } {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    const messages = (saved.messages as ChatMessage[]).map(message => {
      if (message.role === 'user') return message
      const { draft } = message.result
      return { ...message, result: { ...message.result, draft: draft && refreshDraft(draft) } }
    })
    return { messages, question: String(saved.question ?? '') }
  } catch {
    // Ничего не сохранено или запись повреждена: начинаем с чистого разговора.
    return { messages: [], question: '' }
  }
}

function CallLog({ log }: { log: LogEntry[] }) {
  return (
    <section aria-label="Журнал вызова функции" className="text-xs">
      <h3 className="mb-1 font-semibold uppercase tracking-wider text-muted-foreground">Журнал</h3>
      {log.length === 0 ? (
        <p className="text-muted-foreground">без функции</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {log.map((entry, i) => (
            <li key={i} className="rounded-md border bg-muted/40 p-3">
              <p className="font-mono break-all">
                {entry.name}({JSON.stringify(entry.arguments)})
              </p>
              {entry.error ? (
                <p className="mt-1 text-destructive">ошибка: {entry.error}</p>
              ) : (
                <p className="mt-1 text-muted-foreground">
                  {entry.note ?? (entry.count === undefined ? 'код вернул сведения об авторе' : `товаров вернул код: ${entry.count}`)}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function Consultant() {
  const [saved] = useState(loadChat)
  const [question, setQuestion] = useState(saved.question)
  const [pending, setPending] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>(saved.messages)
  const [error, setError] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  const trimmed = question.trim()
  const loading = pending !== ''
  const lastDraft = messages.findLastIndex(m => m.role === 'assistant' && m.result.draft !== undefined)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length, pending, error])

  // Панель при закрытии удаляется из страницы: открываясь, показываем конец переписки.
  const scrollToEnd = useCallback((list: HTMLDivElement | null) => {
    if (list) list.scrollTop = list.scrollHeight
  }, [])

  // Вопрос без ответа тоже сохраняем: если страницу выгрузят, он вернётся в поле ввода.
  const unsent = pending || question
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ messages, question: unsent }))
    } catch {
      // Хранилище переполнено или запрещено: разговор живёт до перезагрузки.
    }
  }, [messages, unsent])

  async function ask(text: string) {
    if (!text.trim() || loading) return
    setPending(text.trim())
    setQuestion('')
    setError('')
    // При неудаче вопрос возвращается в поле и в переписку не попадает.
    const fail = (message: string) => {
      setError(message)
      setQuestion(text)
    }
    try {
      const response = await fetch('/api/consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text, history: messages.slice(-HISTORY_LIMIT).map(toHistory) }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok || !data || typeof data.answer !== 'string') {
        fail(data?.error ?? 'Не удалось получить ответ. Попробуйте позже.')
      } else {
        setMessages(prev => [
          ...prev,
          { role: 'user', text: text.trim() },
          { role: 'assistant', result: data as ConsultantResult, draftStatus: 'draft' },
        ])
      }
    } catch (cause) {
      fail(
        cause instanceof DOMException && cause.name === 'TimeoutError'
          ? 'Консультант долго не отвечает. Спросите ещё раз.'
          : 'Нет связи с консультантом. Проверьте подключение.',
      )
    } finally {
      setPending('')
    }
  }

  function setDraftStatus(index: number, draftStatus: DraftStatus) {
    setMessages(prev => prev.map((m, i) => (i === index && m.role === 'assistant' ? { ...m, draftStatus } : m)))
  }

  function reset() {
    setMessages([])
    setQuestion('')
    setError('')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    void ask(question)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      void ask(question)
    }
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" aria-label="Консультант" className="gap-1.5">
          <Sparkles />
          <span className="hidden sm:inline">Консультант</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-5 py-4 text-left">
          <SheetTitle>Консультант</SheetTitle>
          <SheetDescription>Спросите о книге, ценах, старте продаж и авторе или соберите корзину.</SheetDescription>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2 w-fit gap-1.5"
            onClick={reset}
            disabled={loading || messages.length === 0}
          >
            <RotateCcw />
            Новый разговор
          </Button>
        </SheetHeader>

        <div ref={scrollToEnd} className="flex-1 overflow-y-auto px-5 py-4">
          {messages.length === 0 && !loading && (
            <div className="flex flex-wrap gap-2">
              {examples.map(text => (
                <Button
                  key={text}
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="h-auto whitespace-normal py-1.5 text-left text-xs"
                  onClick={() => void ask(text)}
                >
                  {text}
                </Button>
              ))}
            </div>
          )}

          <div role="log" aria-label="Переписка" className="flex flex-col gap-4">
            {messages.map((message, index) =>
              message.role === 'user' ? (
                <p key={index} className="ml-8 self-end whitespace-pre-wrap rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">
                  {message.text}
                </p>
              ) : (
                <div key={index} className="mr-8 flex flex-col gap-3">
                  <Card className="p-4">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.result.answer}</p>
                  </Card>
                  {message.result.draft && (
                    <CartDraftCard
                      draft={message.result.draft}
                      status={message.draftStatus}
                      onStatusChange={status => setDraftStatus(index, status)}
                      replaced={index < lastDraft}
                    />
                  )}
                  <CallLog log={message.result.log} />
                </div>
              ),
            )}
            {loading && (
              <>
                <p className="ml-8 self-end whitespace-pre-wrap rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">{pending}</p>
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Думаю…
                </p>
              </>
            )}
          </div>

          {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
          <div ref={endRef} />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2 border-t px-5 py-3">
          <label htmlFor="consultant-question" className="sr-only">Ваш вопрос</label>
          <Textarea
            id="consultant-question"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={MAX_QUESTION}
            rows={2}
            placeholder="Например: когда выйдет книга?"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">{question.length}/{MAX_QUESTION}</span>
            <Button type="submit" size="sm" disabled={!trimmed || loading}>
              {loading ? 'Думаю…' : 'Спросить'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
