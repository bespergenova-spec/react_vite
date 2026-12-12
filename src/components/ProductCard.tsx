import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import Rating from './Rating'
import type { Product } from '../types'
import { useCart } from '../store/cartContext'

const categoryLabel: Record<string, string> = {
  book: 'Книга',
  course: 'Курс',
  training: 'Тренинг',
}

export default function ProductCard({ product }: { product: Product }) {
  const { add } = useCart()

  return (
    <Card className="flex h-full flex-row gap-0 overflow-hidden py-0 transition-shadow hover:shadow-md sm:flex-col">
      <Link to={`/product/${product.id}`} className="block w-28 shrink-0 overflow-hidden sm:w-full">
        <img
          src={product.image}
          alt={product.title}
          className="h-28 w-28 object-cover transition-transform duration-500 hover:scale-105 sm:h-52 sm:w-full"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <CardContent className="flex-1 p-3 sm:p-4">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
              {categoryLabel[product.category]}
            </span>
            {product.badge && <Badge className="px-1.5 py-0 text-[9px]">{product.badge}</Badge>}
          </div>

          <Link
            to={`/product/${product.id}`}
            className="line-clamp-2 text-sm font-bold leading-snug transition-opacity hover:opacity-70"
          >
            {product.title}
          </Link>

          <p className="mt-1 truncate text-xs text-muted-foreground">{product.author}</p>

          <div className="mt-2 flex items-center gap-1.5">
            <span className="text-xs font-semibold">{product.rating}</span>
            <Rating value={product.rating} />
            <span className="text-xs text-muted-foreground">({product.reviewCount.toLocaleString('ru-RU')})</span>
          </div>
        </CardContent>

        <CardFooter className="flex flex-wrap items-center justify-between gap-2 p-3 pt-0 sm:p-4 sm:pt-0">
          <div>
            <span className="text-sm font-bold">{product.price.toLocaleString('ru-RU')} ₽</span>
            {product.oldPrice && (
              <span className="ml-2 text-xs text-muted-foreground line-through">
                {product.oldPrice.toLocaleString('ru-RU')} ₽
              </span>
            )}
          </div>
          <Button size="sm" className="h-8 px-3 text-xs" onClick={() => add(product)}>
            + В корзину
          </Button>
        </CardFooter>
      </div>
    </Card>
  )
}
