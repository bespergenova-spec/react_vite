import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../store/cartContext'
import { useTheme } from '../store/themeContext'

function IconSearch() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
    </svg>
  )
}

function IconBag({ count }: { count: number }) {
  return (
    <span className="relative">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
      {count > 0 && (
        <span
          className="absolute -top-2 -right-2 w-[18px] h-[18px] rounded-full text-[10px] font-bold flex items-center justify-center leading-none"
          style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
        >
          {count > 9 ? '9+' : count}
        </span>
      )}
    </span>
  )
}

function IconSun() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  )
}

function IconMoon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  )
}

const navLinks = [
  { to: '/catalog?cat=book', label: 'Книги' },
  { to: '/catalog?cat=course', label: 'Курсы' },
  { to: '/catalog?cat=training', label: 'Тренинги' },
]

export default function Header() {
  const { count, toggleCart } = useCart()
  const { theme, toggle } = useTheme()
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const navigate = useNavigate()

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    if (q) {
      navigate(`/catalog?q=${encodeURIComponent(q)}`)
      setQuery('')
      setSearchOpen(false)
    }
  }

  return (
    <header
      className="sticky top-0 z-40"
      style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)', transition: 'background 0.25s, border-color 0.25s' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center h-14 gap-4">

          {/* Logo */}
          <Link to="/" className="font-display font-bold text-xl tracking-tight shrink-0 c-text" style={{ color: 'var(--text)' }}>
            Знания
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-5 ml-6">
            {navLinks.map(l => (
              <Link
                key={l.to}
                to={l.to}
                className="text-sm font-medium transition-opacity hover:opacity-50"
                style={{ color: 'var(--text)' }}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Desktop search */}
          <form onSubmit={handleSearch} className="hidden sm:flex flex-1 max-w-56 ml-auto">
            <div className="relative w-full">
              <input
                className="search-input w-full text-sm py-1.5 pl-0 pr-7"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Поиск..."
              />
              <button type="submit" className="absolute right-0 top-1/2 -translate-y-1/2 opacity-40 hover:opacity-100 transition-opacity" style={{ color: 'var(--text)' }}>
                <IconSearch />
              </button>
            </div>
          </form>

          {/* Icon actions */}
          <div className="flex items-center gap-1 ml-auto sm:ml-0">
            {/* Mobile search */}
            <button
              onClick={() => setSearchOpen(s => !s)}
              className="sm:hidden p-2 opacity-50 hover:opacity-100 transition-opacity"
              style={{ color: 'var(--text)' }}
              aria-label="Поиск"
            >
              <IconSearch />
            </button>

            {/* Theme */}
            <button
              onClick={toggle}
              className="p-2 opacity-50 hover:opacity-100 transition-opacity"
              style={{ color: 'var(--text)' }}
              aria-label={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            >
              {theme === 'dark' ? <IconSun /> : <IconMoon />}
            </button>

            {/* Cart */}
            <button
              onClick={toggleCart}
              className="p-2 opacity-50 hover:opacity-100 transition-opacity"
              style={{ color: 'var(--text)' }}
              aria-label="Корзина"
            >
              <IconBag count={count} />
            </button>
          </div>
        </div>

        {/* Mobile search row */}
        {searchOpen && (
          <form onSubmit={handleSearch} className="sm:hidden pb-3">
            <input
              className="w-full text-sm py-2 px-3 rounded-sm"
              style={{ background: 'var(--tag)', color: 'var(--text)', border: 'none', outline: 'none' }}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Поиск книг, курсов..."
              autoFocus
            />
          </form>
        )}
      </div>
    </header>
  )
}
