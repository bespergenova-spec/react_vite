import { useState } from 'react'
import { Loader2, Sparkles } from 'lucide-react'
import OrderDraftCard, { type OrderDraft } from '@/components/OrderDraftCard'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'

const MAX_QUESTION = 500
const TIMEOUT_MS = 45_000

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
  draft?: OrderDraft
}

export default function Consultant() {
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ConsultantResult | null>(null)
  const [error, setError] = useState('')
  const [runId, setRunId] = useState(0)

  const trimmed = question.trim()

  async function ask(text: string) {
    if (!text.trim() || loading) return
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const response = await fetch('/api/consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok || !data || typeof data.answer !== 'string') {
        setError(data?.error ?? 'Не удалось получить ответ. Попробуйте позже.')
      } else {
        setResult(data as ConsultantResult)
        setRunId(id => id + 1)
      }
    } catch (cause) {
      setError(
        cause instanceof DOMException && cause.name === 'TimeoutError'
          ? 'Консультант долго не отвечает. Спросите ещё раз.'
          : 'Нет связи с консультантом. Проверьте подключение.',
      )
    } finally {
      setLoading(false)
    }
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
          <SheetDescription>Спросите о книге, ценах, старте продаж и авторе или закажите книгу.</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <label htmlFor="consultant-question" className="sr-only">Ваш вопрос</label>
            <Textarea
              id="consultant-question"
              value={question}
              onChange={e => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={MAX_QUESTION}
              rows={3}
              placeholder="Например: когда выйдет книга?"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">{question.length}/{MAX_QUESTION}</span>
              <Button type="submit" size="sm" disabled={!trimmed || loading}>
                {loading && <Loader2 className="animate-spin" />}
                {loading ? 'Думаю…' : 'Спросить'}
              </Button>
            </div>
          </form>

          {!result && !error && !loading && (
            <div className="mt-4 flex flex-wrap gap-2">
              {examples.map(text => (
                <Button
                  key={text}
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="h-auto whitespace-normal py-1.5 text-left text-xs"
                  onClick={() => { setQuestion(text); void ask(text) }}
                >
                  {text}
                </Button>
              ))}
            </div>
          )}

          <div aria-live="polite" className="mt-5">
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

            {result && (
              <div className="flex flex-col gap-4">
                <Card className="p-4">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{result.answer}</p>
                </Card>

                {result.draft && <OrderDraftCard key={runId} draft={result.draft} />}

                <section aria-label="Журнал вызова функции">
                  <Separator className="mb-3" />
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Журнал</h3>
                  {result.log.length === 0 ? (
                    <p className="text-sm text-muted-foreground">без функции</p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {result.log.map((entry, i) => (
                        <li key={i} className="rounded-md border bg-muted/40 p-3 text-xs">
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
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
