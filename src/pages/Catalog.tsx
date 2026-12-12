import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { products, categoryLabels } from '../data/products'
import type { Category } from '../types'
import ProductCard from '../components/ProductCard'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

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
    if (cat !== 'all') list = list.filter(p => p.category === (cat as Category))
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
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 border-b pb-5">
        <h1 className="text-4xl font-bold">{q ? `«${q}»` : (categoryLabels[cat] ?? 'Каталог')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {filtered.length} {filtered.length === 1 ? 'товар' : filtered.length < 5 ? 'товара' : 'товаров'}
        </p>
      </div>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Tabs value={cat} onValueChange={setCategory}>
          <TabsList>
            {tabs.map(t => (
              <TabsTrigger key={t.id} value={t.id}>{t.label}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map(o => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-4xl font-bold opacity-15">Пусто</p>
          <p className="mt-4 text-sm text-muted-foreground">
            Попробуйте изменить запрос или выбрать другую категорию
          </p>
          <Button variant="link" className="mt-4" onClick={() => setParams({})}>
            Сбросить фильтры
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </main>
  )
}
