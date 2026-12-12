import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { products, categoryLabels } from '../data/products'
import type { Category } from '../types'
import ProductCard from '../components/ProductCard'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'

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
    <Container maxWidth="xl" component="main" sx={{ px: { xs: 2, sm: 3 }, py: { xs: 4, sm: 6 } }}>
      <Box sx={{ mb: 4, pb: 2.5, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h3" fontWeight={700}>
          {q ? `«${q}»` : (categoryLabels[cat] ?? 'Каталог')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {filtered.length} {filtered.length === 1 ? 'товар' : filtered.length < 5 ? 'товара' : 'товаров'}
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          mb: 4,
          flexWrap: 'wrap',
        }}
      >
        <Tabs
          value={cat}
          onChange={(_, v) => setCategory(v)}
          sx={{ minHeight: 36 }}
          TabIndicatorProps={{ style: { height: 2 } }}
        >
          {tabs.map(t => (
            <Tab
              key={t.id}
              value={t.id}
              label={t.label}
              sx={{ minHeight: 36, fontSize: 14, textTransform: 'none', fontWeight: 500, px: 1.5 }}
            />
          ))}
        </Tabs>
        <Select
          value={sort}
          onChange={e => setSort(e.target.value)}
          size="small"
          sx={{ fontSize: 14, minWidth: 180 }}
        >
          {sortOptions.map(o => (
            <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
          ))}
        </Select>
      </Box>

      {filtered.length === 0 ? (
        <Box sx={{ py: 15, textAlign: 'center' }}>
          <Typography variant="h3" fontWeight={700} sx={{ opacity: 0.15 }}>Пусто</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Попробуйте изменить запрос или выбрать другую категорию
          </Typography>
          <Button onClick={() => setParams({})} color="primary" sx={{ mt: 3 }}>
            Сбросить фильтры
          </Button>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {filtered.map(p => (
            <Grid item xs={12} sm={6} lg={4} xl={3} key={p.id}>
              <ProductCard product={p} />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  )
}
