import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { book, formatLabels, formatPrice } from '../data/products'
import { useCart } from '../store/cartContext'
import type { Product } from '../types'
import ProductImage from './ProductImage'

export default function ProductCard({ product }: { product: Product }) {
  const { add } = useCart()
  const label = formatLabels[product.format]

  return (
    <li className="list-none">
      <Card className="flex h-full gap-5 p-5 sm:gap-6 sm:p-6">
        <Link to={`/product/${product.id}`} tabIndex={-1} aria-hidden="true" className="w-24 shrink-0 sm:w-36">
          <ProductImage id={product.id} title={product.title} />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
          <Badge variant="secondary">{book.salesNote}</Badge>
          <h3 className="font-heading text-2xl font-semibold leading-tight">
            <Link to={`/product/${product.id}`} className="hover:text-gold">
              {product.title}
            </Link>
          </h3>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p>
          <p className="mt-auto text-sm font-medium">{formatPrice(product.price)}</p>
          <Button size="sm" variant="outline" onClick={() => add(product)} aria-label={`В корзину: ${product.title}`}>
            В корзину
          </Button>
        </div>
      </Card>
    </li>
  )
}
