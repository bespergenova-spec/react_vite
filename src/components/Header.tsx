import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Moon, Search, ShoppingBag, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Consultant from './Consultant'
import Logo from './Logo'
import { useCart } from '../store/cartContext'
import { useTheme } from '../store/themeContext'

const navLinks = [
  { to: '/catalog?cat=book', label: 'Книги' },
  { to: '/catalog?cat=course', label: 'Курсы' },
  { to: '/catalog?cat=training', label: 'Тренинги' },
]

export default function Header() {
  const { count, toggleCart } = useCart()
  const { theme, toggle } = useTheme()
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    if (q) {
      navigate(`/catalog?q=${encodeURIComponent(q)}`)
      setQuery('')
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:h-16 sm:px-6">
        <Link to="/" className="mr-4 flex shrink-0 items-center gap-2 text-xl font-extrabold tracking-tight">
          <Logo />
          Знания
        </Link>

        <nav aria-label="Основная навигация" className="hidden gap-1 md:flex">
          {navLinks.map(l => (
            <Button key={l.to} asChild variant="ghost" size="sm" className="text-muted-foreground">
              <Link to={l.to}>{l.label}</Link>
            </Button>
          ))}
        </nav>

        <form onSubmit={handleSearch} role="search" className="relative ml-auto hidden sm:block">
          <Input
            type="search"
            aria-label="Поиск по каталогу"
            placeholder="Поиск..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="h-9 w-56 pr-9"
          />
          <button
            type="submit"
            aria-label="Искать"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <Search className="size-4" />
          </button>
        </form>

        <div className="ml-auto flex items-center gap-1 sm:ml-0">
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
