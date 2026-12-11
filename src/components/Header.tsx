import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../store/cartContext'

export default function Header() {
  const { count, toggleCart } = useCart()
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/catalog?q=${encodeURIComponent(query.trim())}`)
      setQuery('')
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="text-2xl">📚</span>
          <span className="font-bold text-xl text-slate-800 hidden sm:block">Знания</span>
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-xl">
          <div className="relative">
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Книги, курсы, тренинги..."
              className="w-full pl-4 pr-10 py-2 rounded-full border border-slate-300 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600">
              🔍
            </button>
          </div>
        </form>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link to="/catalog?cat=book" className="hover:text-indigo-600 transition-colors">Книги</Link>
          <Link to="/catalog?cat=course" className="hover:text-indigo-600 transition-colors">Курсы</Link>
          <Link to="/catalog?cat=training" className="hover:text-indigo-600 transition-colors">Тренинги</Link>
        </nav>

        <button
          onClick={toggleCart}
          className="relative ml-auto shrink-0 p-2 rounded-full hover:bg-indigo-50 transition-colors"
          aria-label="Корзина"
        >
          <span className="text-xl">🛒</span>
          {count > 0 && (
            <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {count > 9 ? '9+' : count}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
