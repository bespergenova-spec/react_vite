import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { products, categoryLabels } from '../data/products'
import type { Category } from '../types'
import ProductCard from '../components/ProductCard'

const sortOptions = [
  { value: 'popular', label: 'По популярности' },
  { value: 'price_asc', label: 'Дешевле сначала' },
  { value: 'price_desc', label: 'Дороже сначала' },
  { value: 'rating', label: 'По рейтингу' },
]

const categoryTabs: Array<{ id: string; label: string; icon: string }> = [
  { id: 'all', label: 'Все', icon: '🛍️' },
  { id: 'book', label: 'Книги', icon: '📖' },
  { id: 'course', label: 'Курсы', icon: '🎓' },
  { id: 'training', label: 'Тренинги', icon: '🏋️' },
]

export default function Catalog() {
  const [params, setParams] = useSearchParams()
  const cat = params.get('cat') ?? 'all'
  const q = params.get('q') ?? ''
  const [sort, setSort] = useState('popular')

  function setCategory(id: string) {
    const next = new URLSearchParams(params)
    if (id === 'all') next.delete('cat')
    else next.set('cat', id)
    setParams(next)
  }

  const filtered = useMemo(() => {
    let list = [...products]
    if (cat !== 'all') list = list.filter(p => p.category === cat as Category)
    if (q) {
      const lq = q.toLowerCase()
      list = list.filter(p =>
        p.title.toLowerCase().includes(lq) ||
        p.author.toLowerCase().includes(lq) ||
        p.description.toLowerCase().includes(lq),
      )
    }
    switch (sort) {
      case 'price_asc': return list.sort((a, b) => a.price - b.price)
      case 'price_desc': return list.sort((a, b) => b.price - a.price)
      case 'rating': return list.sort((a, b) => b.rating - a.rating)
      default: return list.sort((a, b) => b.reviewCount - a.reviewCount)
    }
  }, [cat, q, sort])

  return (
    <main className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-800">
          {q ? `Результаты поиска: «${q}»` : (categoryLabels[cat] ?? 'Каталог')}
        </h1>
        <p className="text-slate-500 mt-1">{filtered.length} товаров</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {categoryTabs.map(t => (
          <button
            key={t.id}
            onClick={() => setCategory(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              cat === t.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-400'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}

        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          className="ml-auto border border-slate-200 rounded-full px-4 py-2 text-sm text-slate-600 focus:outline-none focus:border-indigo-400 bg-white"
        >
          {sortOptions.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-24 text-slate-400">
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-xl">Ничего не найдено</p>
          <p className="text-sm mt-2">Попробуйте изменить запрос или категорию</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </main>
  )
}
