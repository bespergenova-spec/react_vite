import { useState } from 'react'
import { Loader2, MessageCircle, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import type { ConsultantResponse, ToolLogEntry } from '../types'

const MAX_LENGTH = 500

function plural(n: number, one: string, few: string, many: string) {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return one
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few
  return many
}

function LogEntry({ entry }: { entry: ToolLogEntry }) {
  return (
    <li className="rounded-md border bg-muted/50 p-3 text-xs">
      <p className="break-all font-mono">
        {entry.name}
        <span className="text-muted-foreground">({JSON.stringify(entry.arguments)})</span>
      </p>
      {entry.error ? (
        <p className="mt-1 text-destructive">Не выполнено: {entry.error}</p>
      ) : (
        <p className="mt-1 text-muted-foreground">
          Код вернул {entry.resultCount} {plural(entry.resultCount, 'товар', 'товара', 'товаров')}
        </p>
      )}
    </li>
  )
}

export default function Consultant() {
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ConsultantResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function ask() {
    const q = question.trim()
    if (!q || loading) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await fetch('/api/consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      })
      const data: unknown = await res.json().catch(() => null)
      if (!res.ok) {
        const msg = (data as { error?: unknown } | null)?.error
        throw new Error(typeof msg === 'string' ? msg : 'Не удалось получить ответ')
      }
      setResult(data as ConsultantResponse)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось получить ответ')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <MessageCircle className="size-4" />
          Консультант
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-5 py-4 text-left">
          <SheetTitle>Консультант</SheetTitle>
          <SheetDescription>Подскажет книги, курсы и тренинги из каталога</SheetDescription>
        </SheetHeader>

        <form
          onSubmit={e => {
            e.preventDefault()
            void ask()
          }}
          className="flex flex-col gap-2 border-b px-5 py-4"
        >
          <Textarea
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                void ask()
              }
            }}
            maxLength={MAX_LENGTH}
            placeholder="Например: что подарить другу до 1000 ₽?"
            aria-label="Ваш вопрос"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {question.length}/{MAX_LENGTH}
            </span>
            <Button type="submit" size="sm" disabled={loading || question.trim() === ''}>
              {loading ? <Loader2 className="animate-spin" /> : <Send />}
              Спросить
            </Button>
          </div>
        </form>

        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-4 px-5 py-4" aria-live="polite">
            {loading && <p className="text-sm text-muted-foreground">Консультант думает…</p>}
            {error && <p className="text-sm text-destructive">{error}</p>}
            {result && (
              <>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{result.answer}</p>
                <Separator />
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Журнал</p>
                  {result.log.length === 0 ? (
                    <p className="text-sm text-muted-foreground">без функции</p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {result.log.map((entry, i) => (
                        <LogEntry key={i} entry={entry} />
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
