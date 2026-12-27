import { Link, useParams } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import ProductImage from '../components/ProductImage'
import { book, formatLabels, formatPrice, products } from '../data/products'
import { useCart } from '../store/cartContext'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const { add, toggleCart } = useCart()
  const product = products.find(p => p.id === id)

  if (!product) return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-24 text-center sm:px-6">
      <h1 className="font-heading text-4xl font-semibold">Издание не найдено</h1>
      <Button asChild variant="link" className="mt-4">
        <Link to="/catalog">← Ко всем книгам</Link>
      </Button>
    </main>
  )

  const label = formatLabels[product.format]
  const details = [
    ['Жанр', book.genre],
    ['Формат', label],
    ['Состояние', product.status],
    ['Цена', formatPrice(product.price)],
  ]

  function handleAdd() {
    add(product!)
    toggleCart()
  }

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumb aria-label="Хлебные крошки" className="mb-8">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link to="/">Главная</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link to="/catalog">Книги</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{product.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid gap-10 md:grid-cols-[1fr_1.3fr] md:gap-16">
        <ProductImage id={product.id} title={product.title} className="mx-auto max-w-72 md:max-w-sm" />

        <div className="flex flex-col items-start gap-5">
          <Badge>{book.salesNote}</Badge>
          <div>
            <h1 className="font-heading text-5xl font-semibold leading-tight">{product.title}</h1>
            <p className="mt-1 text-muted-foreground">{label} · {product.author}</p>
          </div>
          <p className="leading-relaxed text-muted-foreground">{product.description}</p>

          <dl className="w-full border-t">
            {details.map(([term, value]) => (
              <div key={term} className="flex justify-between gap-4 border-b py-3 text-sm">
                <dt className="text-muted-foreground">{term}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>

          <Button size="lg" onClick={handleAdd}>В корзину</Button>
          <p className="text-sm text-muted-foreground">Заказ можно будет оформить, когда откроются продажи.</p>
        </div>
      </div>
    </main>
  )
}
