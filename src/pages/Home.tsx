import { Link } from 'react-router-dom'
import { products } from '../data/products'
import ProductCard from '../components/ProductCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'

const featured = products.filter(p => p.badge).slice(0, 4)
const newest = [...products].reverse().slice(0, 4)

const categories = [
  { id: 'book', label: 'Книги', count: '2 400+', note: 'Бестселлеры и классика' },
  { id: 'course', label: 'Курсы', count: '380+', note: 'Онлайн-обучение' },
  { id: 'training', label: 'Тренинги', count: '120+', note: 'Живые программы' },
]

const stats = [
  { n: '2 400+', l: 'Книг' },
  { n: '380+', l: 'Курсов' },
  { n: '95K+', l: 'Клиентов' },
]

export default function Home() {
  return (
    <main id="main">
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-12">
        <div className="mb-8 flex items-center gap-4 border-b pb-5">
          <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Книги · Курсы · Тренинги</span>
          <Badge>Скидки до 40%</Badge>
        </div>

        <div className="grid items-end gap-8 md:grid-cols-2 md:gap-16">
          <h1 className="text-[clamp(3rem,10vw,6.5rem)] font-black leading-[0.95] tracking-tight">
            Знания, <br />которые <br />меняют <br />людей
          </h1>

          <div className="flex flex-col gap-6">
            <p className="leading-relaxed text-muted-foreground sm:text-lg">
              Всё для профессионального роста — от бестселлеров до интенсивных живых тренингов.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/catalog">Смотреть каталог →</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/catalog?cat=course">Курсы со скидкой</Link>
              </Button>
            </div>
            <Separator />
            <div className="flex gap-6 sm:gap-10">
              {stats.map(s => (
                <div key={s.l}>
                  <p className="text-2xl font-bold">{s.n}</p>
                  <p className="text-xs text-muted-foreground">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <Separator />
      <section className="mx-auto grid max-w-7xl sm:grid-cols-3">
        {categories.map((cat, i) => (
          <Link
            key={cat.id}
            to={`/catalog?cat=${cat.id}`}
            className={`flex items-center justify-between px-6 py-6 transition-colors hover:bg-accent sm:py-10 ${
              i < 2 ? 'border-b sm:border-b-0 sm:border-r' : ''
            }`}
          >
            <div>
              <p className="text-xl font-bold">{cat.label}</p>
              <p className="text-xs text-muted-foreground">{cat.note}</p>
            </div>
            <span className="ml-4 shrink-0 text-sm text-muted-foreground">{cat.count} →</span>
          </Link>
        ))}
      </section>
      <Separator />

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="text-3xl font-bold">Хиты продаж</h2>
          <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
            <Link to="/catalog">Все →</Link>
          </Button>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map(p => <ProductCard key={p.id} product={p} />)}
        </ul>
      </section>

      {/* Promo */}
      <section className="border-y bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary">Акция месяца</p>
            <p className="mt-1 text-3xl font-bold">−30% на все курсы</p>
            <p className="text-sm text-muted-foreground">До конца декабря 2024</p>
          </div>
          <Button asChild size="lg" className="shrink-0">
            <Link to="/catalog?cat=course">Смотреть курсы →</Link>
          </Button>
        </div>
      </section>

      {/* New arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="text-3xl font-bold">Новинки</h2>
          <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
            <Link to="/catalog">Все →</Link>
          </Button>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {newest.map(p => <ProductCard key={p.id} product={p} />)}
        </ul>
      </section>

      {/* Newsletter */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 sm:pb-20">
        <Card className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-10">
          <div className="flex-1">
            <p className="text-lg font-bold">Скидка 10% на первый заказ</p>
            <p className="text-sm text-muted-foreground">Подпишитесь на рассылку и получите промокод</p>
          </div>
          <form
            className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row"
            onSubmit={e => e.preventDefault()}
          >
            <Input type="email" aria-label="Ваш email" autoComplete="email" placeholder="Ваш email" className="sm:w-56" />
            <Button type="submit">Подписаться</Button>
          </form>
        </Card>
      </section>
    </main>
  )
}
