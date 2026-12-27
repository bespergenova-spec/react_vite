import { Button } from '@/components/ui/button'
import { formatLabels, formatPrice } from '../data/products'
import { useCart } from '../store/cartContext'
import ProductImage from './ProductImage'

/** Список позиций корзины: общий для боковой панели и страницы. */
export default function CartItems() {
  const { items, remove } = useCart()

  return (
    <ul className="flex flex-col divide-y">
      {items.map(product => (
        <li key={product.id} className="flex gap-4 py-4">
          <ProductImage id={product.id} title={product.title} className="w-16 shrink-0 self-start shadow-md" />
          <div className="flex min-w-0 flex-1 flex-col items-start">
            <p className="font-medium">{product.title}</p>
            <p className="text-xs text-muted-foreground">{formatLabels[product.format]} · {formatPrice(product.price)}</p>
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2 mt-2 h-8 px-2 text-xs text-muted-foreground"
              onClick={() => remove(product.id)}
            >
              Удалить
            </Button>
          </div>
        </li>
      ))}
    </ul>
  )
}
