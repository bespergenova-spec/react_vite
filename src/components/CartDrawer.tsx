import { useNavigate } from 'react-router-dom'
import { Minus, Plus, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { useCart } from '../store/cartContext'

export default function CartDrawer() {
  const { items, isOpen, toggleCart, remove, setQty, total, count, clear } = useCart()
  const navigate = useNavigate()

  function handleCheckout() {
    toggleCart()
    navigate('/cart')
  }

  return (
    <Sheet open={isOpen} onOpenChange={open => { if (open !== isOpen) toggleCart() }}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-5 py-4 text-left">
          <SheetTitle>
            Корзина
            {count > 0 && <span className="font-normal text-muted-foreground">{` · ${count}`}</span>}
          </SheetTitle>
          <SheetDescription className="sr-only">Товары в корзине</SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted-foreground">
            <ShoppingBag className="size-14 opacity-25" />
            <p className="text-sm">Корзина пуста</p>
            <Button variant="link" size="sm" onClick={toggleCart}>Перейти в каталог</Button>
          </div>
        ) : (
          <>
            <ScrollArea className="min-h-0 flex-1">
              <ul className="flex flex-col gap-5 px-5 py-4">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="flex gap-3">
                    <img
                      src={product.image}
                      alt=""
                      width={64}
                      height={64}
                      className="size-16 shrink-0 rounded-md border object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-medium leading-snug">{product.title}</p>
                      <p className="text-xs text-muted-foreground">{product.author}</p>
                      <div className="mt-2 flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="icon"
                          className="size-7"
                          onClick={() => (quantity === 1 ? remove(product.id) : setQty(product.id, quantity - 1))}
                          aria-label="Уменьшить"
                        >
                          <Minus />
                        </Button>
                        <span className="w-6 text-center text-sm font-medium">{quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="size-7"
                          onClick={() => setQty(product.id, quantity + 1)}
                          aria-label="Увеличить"
                        >
                          <Plus />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs text-muted-foreground"
                          onClick={() => remove(product.id)}
                        >
                          удалить
                        </Button>
                      </div>
                    </div>
                    <p className="shrink-0 text-sm font-bold">
                      {(product.price * quantity).toLocaleString('ru-RU')} ₽
                    </p>
                  </li>
                ))}
              </ul>
            </ScrollArea>

            <Separator />
            <div className="flex flex-col gap-3 px-5 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-muted-foreground">Итого</span>
                <span className="text-xl font-bold">{total.toLocaleString('ru-RU')} ₽</span>
              </div>
              <Button size="lg" className="w-full" onClick={handleCheckout}>
                Оформить заказ →
              </Button>
              <Button variant="ghost" size="sm" className="w-full text-xs text-muted-foreground" onClick={clear}>
                Очистить корзину
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
