import { useNavigate } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { book } from '../data/products'
import { useCart } from '../store/cartContext'
import CartItems from './CartItems'

export default function CartDrawer() {
  const { items, isOpen, toggleCart, count } = useCart()
  const navigate = useNavigate()

  function goTo(path: string) {
    toggleCart()
    navigate(path)
  }

  return (
    <Sheet open={isOpen} onOpenChange={open => { if (open !== isOpen) toggleCart() }}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-5 py-4 text-left">
          <SheetTitle>
            Корзина
            {count > 0 && <span className="font-normal text-muted-foreground">{` · ${count}`}</span>}
          </SheetTitle>
          <SheetDescription>{book.salesNote}</SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted-foreground">
            <ShoppingBag className="size-14 opacity-25" />
            <p className="text-sm">Корзина пуста</p>
            <Button variant="link" size="sm" onClick={() => goTo('/catalog')}>Посмотреть книгу</Button>
          </div>
        ) : (
          <>
            <ScrollArea className="min-h-0 flex-1">
              <div className="px-5">
                <CartItems />
              </div>
            </ScrollArea>
            <div className="border-t px-5 py-5">
              <Button size="lg" className="w-full" onClick={() => goTo('/cart')}>
                Перейти в корзину
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
