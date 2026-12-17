import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import CartItems from '../components/CartItems'
import { book } from '../data/products'
import { useCart } from '../store/cartContext'

export default function Cart() {
  const { items, clear } = useCart()

  if (items.length === 0) return (
    <main id="main" className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-heading text-4xl font-semibold">Корзина пуста</h1>
      <p className="mt-2 text-muted-foreground">{book.salesNote}. А пока загляните в каталог.</p>
      <Button asChild size="lg" className="mt-8">
        <Link to="/catalog">Посмотреть книгу</Link>
      </Button>
    </main>
  )

  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="font-heading mb-6 text-5xl font-semibold">Корзина</h1>
      <Card className="px-5">
        <CartItems />
      </Card>

      <Card className="mt-6 flex flex-col gap-3 p-6">
        <h2 className="font-heading text-2xl font-semibold">{book.salesNote}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Цены ещё не объявлены, поэтому оплата и оформление пока закрыты. Корзина сохраняется в этом браузере.
        </p>
        <Button size="lg" disabled>Оформить заказ</Button>
      </Card>

      <div className="mt-4 flex flex-wrap justify-between gap-2">
        <Button asChild variant="link" size="sm">
          <Link to="/catalog">← Ко всем книгам</Link>
        </Button>
        <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={clear}>
          Очистить корзину
        </Button>
      </div>
    </main>
  )
}
