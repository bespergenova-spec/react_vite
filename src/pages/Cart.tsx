import { Link } from 'react-router-dom'
import { Minus, Plus, RotateCcw, ShieldCheck, Truck } from 'lucide-react'
import { useCart } from '../store/cartContext'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

export default function Cart() {
  const { items, remove, setQty, total, count, clear } = useCart()

  if (items.length === 0) return (
    <main id="main" className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-6xl font-bold opacity-10">Пусто</p>
      <p className="mt-4 text-lg font-medium">Корзина пуста</p>
      <p className="text-sm text-muted-foreground">Добавьте товары из каталога</p>
      <Button asChild size="lg" className="mt-8">
        <Link to="/catalog">Перейти в каталог →</Link>
      </Button>
    </main>
  )

  return (
    <main id="main" className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 border-b pb-4">
        <h1 className="text-4xl font-bold">Корзина</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {count} {count === 1 ? 'товар' : count < 5 ? 'товара' : 'товаров'}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 lg:gap-10">
        <div className="lg:col-span-2">
          <Card className="gap-0 overflow-hidden py-0">
            {items.map(({ product, quantity }, i) => (
              <div key={product.id}>
                <div className="flex gap-4 p-4">
                  <Link to={`/product/${product.id}`} tabIndex={-1} aria-hidden="true" className="shrink-0">
                    <img
                      src={product.image}
                      alt=""
                      width={80}
                      height={80}
                      loading="lazy"
                      className="size-20 rounded-md border object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/product/${product.id}`}
                      className="line-clamp-2 text-sm font-semibold hover:opacity-70"
                    >
                      {product.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">{product.author}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <div className="flex items-center overflow-hidden rounded-md border">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 rounded-none"
                          onClick={() => (quantity === 1 ? remove(product.id) : setQty(product.id, quantity - 1))}
                          aria-label="Уменьшить"
                        >
                          <Minus />
                        </Button>
                        <span className="flex size-8 items-center justify-center border-x text-sm font-medium">
                          {quantity}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 rounded-none"
                          onClick={() => setQty(product.id, quantity + 1)}
                          aria-label="Увеличить"
                        >
                          <Plus />
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-muted-foreground"
                        onClick={() => remove(product.id)}
                      >
                        Удалить
                      </Button>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold">{(product.price * quantity).toLocaleString('ru-RU')} ₽</p>
                    <p className="text-xs text-muted-foreground">{product.price.toLocaleString('ru-RU')} ₽ / шт</p>
                  </div>
                </div>
                {i < items.length - 1 && <Separator />}
              </div>
            ))}
          </Card>
          <Button variant="ghost" size="sm" className="mt-4 text-xs text-muted-foreground" onClick={clear}>
            Очистить корзину
          </Button>
        </div>

        <div>
          <Card className="sticky top-24 p-6">
            <h2 className="mb-4 text-lg font-bold">Итого</h2>
            <div className="mb-6 flex flex-col gap-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Товаров</span>
                <span>{count} шт.</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Доставка</span>
                <span className="font-semibold text-primary">Бесплатно</span>
              </div>
            </div>
            <Separator className="mb-6" />
            <div className="mb-6 flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">К оплате</span>
              <span className="text-2xl font-bold">{total.toLocaleString('ru-RU')} ₽</span>
            </div>
            <Button size="lg" className="mb-3 w-full">Оформить заказ →</Button>
            <Button asChild variant="ghost" size="sm" className="w-full text-muted-foreground">
              <Link to="/catalog">← Продолжить покупки</Link>
            </Button>
            <Separator className="my-5" />
            <ul className="flex flex-col gap-2 text-xs text-muted-foreground">
              {[
                { icon: ShieldCheck, text: 'Безопасная оплата' },
                { icon: Truck, text: 'Быстрая доставка' },
                { icon: RotateCcw, text: 'Возврат 14 дней' },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2">
                  <Icon className="size-4" />
                  {text}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </main>
  )
}
