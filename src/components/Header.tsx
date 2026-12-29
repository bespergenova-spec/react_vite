import { Link } from 'react-router-dom'
import { Moon, ShoppingBag, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SHOP_NAME } from '../data/products'
import { useCart } from '../store/cartContext'
import { useTheme } from '../store/themeContext'
import Consultant from './Consultant'
import Logo from './Logo'

export default function Header() {
  const { count, toggleCart } = useCart()
  const { theme, toggle } = useTheme()

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Link to="/" className="font-heading mr-2 flex shrink-0 items-center gap-2 text-2xl font-semibold sm:mr-6">
          <Logo />
          <span className="sr-only sm:not-sr-only">{SHOP_NAME}</span>
        </Link>

        <nav aria-label="Основная навигация">
          <Button asChild variant="ghost" size="sm">
            <Link to="/catalog">Книги</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/news">Новости</Link>
          </Button>
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <Consultant />
          <Button variant="ghost" size="icon" onClick={toggle} aria-label="Переключить тему">
            {theme === 'dark' ? <Sun /> : <Moon />}
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleCart} aria-label={count > 0 ? `Корзина, товаров: ${count}` : 'Корзина'} className="relative">
            <ShoppingBag />
            {count > 0 && (
              <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {count > 9 ? '9+' : count}
              </span>
            )}
          </Button>
        </div>
      </div>
    </header>
  )
}
