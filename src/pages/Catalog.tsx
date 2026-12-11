import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { products, categoryLabels } from '../data/products'
import type { Category } from '../types'
import ProductCard from '../components/ProductCard'

const tabs = [
  { id: 'all', label: 'Все' },
  { id: 'book', label: 'Книги' },
  { id: 'course', label: 'Курсы' },
  { id: 'training', label: 'Тренинги' },
]

const sortOptions = [
  { value: 'popular', label: 'По популярности' },
  { value: 'price_asc', label: 'Дешевле' },
  { value: 'price_desc', label: 'Дороже' },
  { value: 'rating', label: 'По рейтингу' },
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
    next.delete('q')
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
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">

      {/* Page title */}
      <div className="mb-8" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.25rem' }}>
        <h1 className="font-display font-bold text-3xl sm:text-4xl" style={{ color: 'var(--text)' }}>
          {q ? `«${q}»` : (categoryLabels[cat] ?? 'Каталог')}
        </h1>
        <p className="text-sm mt-1.5 font-medium" style={{ color: 'var(--muted)' }}>
          {filtered.length} {filtered.length === 1 ? 'товар' : filtered.length < 5 ? 'товара' : 'товаров'}
        </p>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
        {/* Category tabs */}
        <div className="flex items-end gap-5 overflow-x-auto pb-px scroll-snap-x">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setCategory(t.id)}
              className={`cat-tab${cat === t.id ? ' active' : ''}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Sort */}
        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          className="text-sm py-1.5 px-3 font-medium shrink-0"
          style={{
            background: 'var(--bg)',
            color: 'var(--text)',
            border: '1px solid var(--border)',
            outline: 'none',
          }}
        >
          {sortOptions.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-display font-bold text-4xl" style={{ color: 'var(--border)' }}>Пусто</p>
          <p className="text-sm mt-3" style={{ color: 'var(--muted)' }}>
            Попробуйте изменить запрос или выбрать другую категорию
          </p>
          <button onClick={() => { setParams({}); }} className="mt-5 text-sm font-medium transition-opacity hover:opacity-60" style={{ color: 'var(--accent)' }}>
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 grid-gap-px">
          {filtered.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </main>
  )
}
