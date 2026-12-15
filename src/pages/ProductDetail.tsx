import { useParams, Link } from 'react-router-dom'
import { RotateCcw, ShieldCheck } from 'lucide-react'
import { products } from '../data/products'
import { useCart } from '../store/cartContext'
import type { BookMeta, CourseMeta, TrainingMeta } from '../types'
import ProductCard from '../components/ProductCard'
import Rating from '../components/Rating'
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
import { Separator } from '@/components/ui/separator'

function MetaRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-baseline justify-between border-b py-3">
      <span className="text-xs uppercase tracking-widest text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  )
}

function MetaBlock({ meta }: { meta: BookMeta | CourseMeta | TrainingMeta }) {
  if (meta.kind === 'book') return (
    <div>
      <MetaRow label="Страниц" value={meta.pages} />
      <MetaRow label="Жанр" value={meta.genre} />
      <MetaRow label="Издательство" value={meta.publisher} />
      <MetaRow label="Год" value={meta.year} />
    </div>
  )
  if (meta.kind === 'course') return (
    <div>
      <MetaRow label="Длительность" value={meta.duration} />
      <MetaRow label="Уроков" value={meta.lessons} />
      <MetaRow label="Уровень" value={meta.level} />
      <MetaRow label="Формат" value={meta.format} />
    </div>
  )
  return (
    <div>
      <MetaRow label="Длительность" value={meta.duration} />
      <MetaRow label="Формат" value={meta.format} />
      <MetaRow label="Группа" value={meta.groupSize} />
      <MetaRow label="Ближайший" value={meta.nextDate} />
    </div>
  )
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const { add, toggleCart } = useCart()
  const product = products.find(p => p.id === id)

  if (!product) return (
    <main id="main" className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6">
      <p className="text-6xl font-bold opacity-10">404</p>
      <p className="mt-4 text-lg font-medium">Товар не найден</p>
      <Button asChild variant="link" className="mt-4">
        <Link to="/catalog">← Вернуться в каталог</Link>
      </Button>
    </main>
  )

  const p = product
  const related = products.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4)

  function handleBuy() {
    add(p)
    toggleCart()
  }

  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : null
  const categoryName = { book: 'Книга', course: 'Курс', training: 'Тренинг' }[p.category]

  return (
    <main id="main" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumb aria-label="Хлебные крошки" className="mb-8">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link to="/">Главная</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link to="/catalog">Каталог</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{p.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid gap-8 md:grid-cols-2 md:gap-12 lg:gap-16">
        <div className="group overflow-hidden rounded-lg border">
          <img
            src={p.image}
            alt={p.title}
            width={400}
            height={300}
            fetchPriority="high"
            decoding="async"
            className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        <div className="flex flex-col">
          <div className="mb-4 flex items-center gap-3">
            <span className="text-xs uppercase tracking-[0.15em] text-muted-foreground">{categoryName}</span>
            {p.badge && <Badge>{p.badge}</Badge>}
          </div>

          <h1 className="mb-2 text-4xl font-bold leading-tight">{p.title}</h1>
          <p className="mb-4 text-muted-foreground">{p.author}</p>

          <div className="mb-6 flex items-center gap-2">
            <span className="text-sm font-bold">{p.rating}</span>
            <Rating value={p.rating} />
            <span className="text-sm text-muted-foreground">{p.reviewCount.toLocaleString('ru-RU')} отзывов</span>
          </div>

          <p className="mb-6 text-sm leading-relaxed text-muted-foreground">{p.description}</p>

          <div className="mb-6 border-t">
            <MetaBlock meta={p.meta} />
          </div>

          <div className="mb-6 flex items-baseline gap-3">
            <span className="text-3xl font-bold">{p.price.toLocaleString('ru-RU')} ₽</span>
            {p.oldPrice && (
              <span className="text-xl text-muted-foreground line-through">
                {p.oldPrice.toLocaleString('ru-RU')} ₽
              </span>
            )}
            {discount && <Badge>−{discount}%</Badge>}
          </div>

          <div className="flex gap-3">
            <Button size="lg" className="flex-1" onClick={handleBuy}>Купить сейчас →</Button>
            <Button size="lg" variant="outline" onClick={() => add(p)}>В корзину</Button>
          </div>

          <div className="mt-5 flex gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><ShieldCheck className="size-4" />Безопасная оплата</span>
            <span className="flex items-center gap-1.5"><RotateCcw className="size-4" />Возврат 14 дней</span>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <Separator className="mb-10" />
          <h2 className="mb-6 text-3xl font-bold">Похожие товары</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map(x => <ProductCard key={x.id} product={x} />)}
          </ul>
        </section>
      )}
    </main>
  )
}
