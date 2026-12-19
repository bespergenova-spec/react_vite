import { CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { products } from '../data/products'
import { useCart } from '../store/cartContext'

export interface DraftLine {
  id: string
  title: string
  format: string
  price_label: string
}

export interface CartDraft {
  items: DraftLine[]
  total: number | null
  total_label: string
}

export type DraftStatus = 'draft' | 'added' | 'cancelled'

interface Props {
  draft: CartDraft
  /** состояние хранит переписка, чтобы оно не сбрасывалось при закрытии панели */
  status: DraftStatus
  onStatusChange: (status: DraftStatus) => void
  /** есть подборка новее: эту добавить уже нельзя */
  replaced: boolean
}

/** Карточка подборки от консультанта. В корзину книги кладёт только покупатель, кнопкой. */
export default function CartDraftCard({ draft, status, onStatusChange, replaced }: Props) {
  const { items, add } = useCart()
  // Смотрим на саму корзину: если книгу из неё убрали, кнопка появится снова.
  const inCart = draft.items.every(line => items.some(p => p.id === line.id))

  function addToCart() {
    const ids = new Set(draft.items.map(line => line.id))
    products.filter(p => ids.has(p.id)).forEach(add)
    onStatusChange('added')
  }

  if (status === 'cancelled') {
    return (
      <Card className="p-4" role="status">
        <p className="text-sm text-muted-foreground">Подборка отменена. Корзина не изменилась.</p>
      </Card>
    )
  }

  if (replaced && status === 'draft' && !inCart) {
    return (
      <Card className="p-4" role="status">
        <p className="text-sm text-muted-foreground">Подборка заменена новой ниже.</p>
      </Card>
    )
  }

  return (
    <Card className="flex flex-col gap-3 p-4" aria-label="Подборка для корзины">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Для корзины</h3>

      <ul className="flex flex-col divide-y text-sm">
        {draft.items.map(line => (
          <li key={line.id} className="flex items-start justify-between gap-3 py-2 first:pt-0">
            <div className="min-w-0">
              <p className="font-medium">{line.title}</p>
              <p className="text-xs text-muted-foreground">{line.format}</p>
            </div>
            <p className="shrink-0 text-right">{line.price_label}</p>
          </li>
        ))}
      </ul>

      <dl className="flex justify-between gap-3 border-t pt-3 text-sm font-semibold">
        <dt>Сумма</dt>
        <dd>{draft.total_label}</dd>
      </dl>

      {inCart ? (
        <div role="status" className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold">В корзине</p>
            <p className="text-xs text-muted-foreground">Оформить заказ можно будет, когда откроются продажи.</p>
          </div>
        </div>
      ) : (
        <div className="flex gap-2">
          <Button size="sm" onClick={addToCart}>В корзину</Button>
          <Button size="sm" variant="outline" onClick={() => onStatusChange('cancelled')}>Отменить</Button>
        </div>
      )}
    </Card>
  )
}
