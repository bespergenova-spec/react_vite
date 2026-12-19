import { useState } from 'react'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export interface DraftLine {
  id: string
  title: string
  format: string
  quantity: number
  unit_price_label: string
  line_total_label: string
}

export interface OrderDraft {
  items: DraftLine[]
  total_quantity: number
  total: number | null
  total_label: string
}

export type DraftStatus =
  | { kind: 'draft' }
  | { kind: 'sending' }
  | { kind: 'done'; number: string; draft: OrderDraft }
  | { kind: 'cancelled' }

interface Props {
  draft: OrderDraft
  /** состояние хранит переписка, чтобы оно не сбрасывалось при закрытии панели */
  status: DraftStatus
  onStatusChange: (status: DraftStatus) => void
  /** есть черновик новее: этот подтвердить уже нельзя */
  replaced: boolean
}

/** Карточка черновика. Заказ создаётся только отдельным запросом по кнопке «Подтвердить». */
export default function OrderDraftCard({ draft, status, onStatusChange, replaced }: Props) {
  const [error, setError] = useState('')

  async function confirm() {
    onStatusChange({ kind: 'sending' })
    setError('')
    try {
      const response = await fetch('/api/order/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: draft.items.map(line => ({ name: line.title, quantity: line.quantity })) }),
        signal: AbortSignal.timeout(15_000),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok || !data || typeof data.order_number !== 'string') {
        setError(data?.error ?? 'Не удалось оформить заказ. Попробуйте ещё раз.')
        onStatusChange({ kind: 'draft' })
        return
      }
      onStatusChange({ kind: 'done', number: data.order_number, draft: data.draft as OrderDraft })
    } catch {
      setError('Нет связи с магазином. Попробуйте ещё раз.')
      onStatusChange({ kind: 'draft' })
    }
  }

  if (status.kind === 'cancelled') {
    return (
      <Card className="p-4" role="status">
        <p className="text-sm text-muted-foreground">Черновик отменён. Заказ не создан.</p>
      </Card>
    )
  }

  if (replaced && status.kind === 'draft') {
    return (
      <Card className="p-4" role="status">
        <p className="text-sm text-muted-foreground">Черновик заменён новым ниже.</p>
      </Card>
    )
  }

  const shown = status.kind === 'done' ? status.draft : draft

  return (
    <Card className="gap-3 p-4" aria-label="Черновик заказа">
      {status.kind === 'done' ? (
        <div role="status" className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold">Заказ принят</p>
            <p className="text-sm text-muted-foreground">Номер заказа: № {status.number}</p>
            <p className="text-xs text-muted-foreground">Это предзаказ: старт продаж скоро.</p>
          </div>
        </div>
      ) : (
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Черновик заказа</h3>
      )}

      <ul className="flex flex-col divide-y text-sm">
        {shown.items.map(line => (
          <li key={line.id} className="flex items-start justify-between gap-3 py-2 first:pt-0">
            <div className="min-w-0">
              <p className="font-medium">{line.title}</p>
              <p className="text-xs text-muted-foreground">
                {line.format} · {line.quantity} шт. × {line.unit_price_label}
              </p>
            </div>
            <p className="shrink-0 text-right">{line.line_total_label}</p>
          </li>
        ))}
      </ul>

      <dl className="flex flex-col gap-1 border-t pt-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Всего штук</dt>
          <dd>{shown.total_quantity}</dd>
        </div>
        <div className="flex justify-between gap-3 font-semibold">
          <dt>Сумма</dt>
          <dd>{shown.total_label}</dd>
        </div>
      </dl>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      {status.kind !== 'done' && (
        <div className="flex gap-2">
          <Button size="sm" onClick={() => void confirm()} disabled={status.kind === 'sending'}>
            {status.kind === 'sending' && <Loader2 className="animate-spin" />}
            Подтвердить
          </Button>
          <Button size="sm" variant="outline" onClick={() => onStatusChange({ kind: 'cancelled' })} disabled={status.kind === 'sending'}>
            Отменить
          </Button>
        </div>
      )}
    </Card>
  )
}
