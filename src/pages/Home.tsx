import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import ProductImage from '../components/ProductImage'
import ProductCard from '../components/ProductCard'
import { book, products, stages } from '../data/products'

const faq = [
  {
    q: 'Когда можно будет купить книгу?',
    a: 'Старт продаж скоро. Точная дата появится на этой странице, когда будет известна.',
  },
  {
    q: 'Как называется книга?',
    a: 'Названия пока нет: рукопись ещё в работе. Как только оно появится, обложка и аннотация обновятся.',
  },
  {
    q: 'Сколько стоят книги?',
    a: 'Цены указаны в каталоге в тенге. Цена романа, который пишется сейчас, ещё не объявлена.',
  },
  {
    q: 'Можно ли оформить заказ уже сейчас?',
    a: 'Пока нет. Книгу можно добавить в корзину: она сохранится в этом браузере, а оформление откроется со стартом продаж.',
  },
]

export default function Home() {
  return (
    <main id="main">
      <section className="hero-sky border-b">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-[1.4fr_1fr] md:gap-16">
          <div className="flex flex-col items-start gap-6">
            <Badge className="px-3 py-1">{book.salesNote}</Badge>
            <h1 className="font-heading text-5xl font-semibold leading-[1.05] text-balance sm:text-6xl lg:text-7xl">
              Новый <span className="whitespace-nowrap">фэнтези-мир</span> уже <span className="text-gold">на кончике пера</span>
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">{book.annotation}</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/catalog">Посмотреть книги</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/#path">Как идёт работа</Link>
              </Button>
            </div>
          </div>

          <ProductImage id="ebook" className="mx-auto max-w-64 md:max-w-80 md:rotate-2" />
        </div>
      </section>

      <section id="path" aria-labelledby="path-title" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-20">
        <h2 id="path-title" className="font-heading mb-8 text-4xl font-semibold">Путь книги</h2>
        <ol className="grid gap-6 sm:grid-cols-4">
          {stages.map((stage, i) => (
            <li
              key={stage.title}
              aria-current={stage.current ? 'step' : undefined}
              className={cn('border-t-2 pt-4', stage.current && 'border-t-gold')}
            >
              <p className={cn('text-sm', stage.current ? 'font-semibold text-gold' : 'text-muted-foreground')}>
                {stage.current ? 'Сейчас' : `Этап ${i + 1}`}
              </p>
              <p className="font-heading mt-1 text-2xl font-semibold">{stage.title}</p>
              <p className="text-sm text-muted-foreground">{stage.note}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="editions-title" className="border-y bg-secondary/40">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <h2 id="editions-title" className="font-heading mb-2 text-4xl font-semibold">Книги</h2>
          <p className="mb-8 text-muted-foreground">Все книги выйдут в электронном формате.</p>
          <ul className="grid max-w-2xl gap-5">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </ul>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <h2 id="faq-title" className="font-heading mb-6 text-4xl font-semibold">Вопросы и ответы</h2>
        <div className="border-t">
          {faq.map(item => (
            <details key={item.q} name="faq" className="group border-b">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
                {item.q}
                <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="pb-4 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  )
}
