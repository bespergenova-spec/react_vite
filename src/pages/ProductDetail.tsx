import { useParams, Link } from 'react-router-dom'
import { products } from '../data/products'
import { useCart } from '../store/cartContext'
import type { BookMeta, CourseMeta, TrainingMeta } from '../types'
import ProductCard from '../components/ProductCard'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import MuiLink from '@mui/material/Link'
import Rating from '@mui/material/Rating'
import Stack from '@mui/material/Stack'

function MetaRow({ label, value }: { label: string; value: string | number }) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        py: 1.5,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: '0.1em', color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={500}>{value}</Typography>
    </Box>
  )
}

function MetaBlock({ meta }: { meta: BookMeta | CourseMeta | TrainingMeta }) {
  if (meta.kind === 'book') return (
    <Box>
      <MetaRow label="Страниц" value={meta.pages} />
      <MetaRow label="Жанр" value={meta.genre} />
      <MetaRow label="Издательство" value={meta.publisher} />
      <MetaRow label="Год" value={meta.year} />
    </Box>
  )
  if (meta.kind === 'course') return (
    <Box>
      <MetaRow label="Длительность" value={meta.duration} />
      <MetaRow label="Уроков" value={meta.lessons} />
      <MetaRow label="Уровень" value={meta.level} />
      <MetaRow label="Формат" value={meta.format} />
    </Box>
  )
  return (
    <Box>
      <MetaRow label="Длительность" value={meta.duration} />
      <MetaRow label="Формат" value={meta.format} />
      <MetaRow label="Группа" value={meta.groupSize} />
      <MetaRow label="Ближайший" value={meta.nextDate} />
    </Box>
  )
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const { add, toggleCart } = useCart()
  const product = products.find(p => p.id === id)

  if (!product) return (
    <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3 }, py: 15, textAlign: 'center' }}>
      <Typography variant="h2" fontWeight={700} sx={{ opacity: 0.1 }}>404</Typography>
      <Typography variant="h6" fontWeight={500} sx={{ mt: 2 }}>Товар не найден</Typography>
      <MuiLink component={Link} to="/catalog" color="primary" sx={{ mt: 3, display: 'inline-block' }}>
        ← Вернуться в каталог
      </MuiLink>
    </Container>
  )

  const p = product
  const related = products.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4)

  function handleBuy() {
    add(p)
    toggleCart()
  }

  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : null

  const categoryName = { book: 'Книга', course: 'Курс', training: 'Тренинг' }[p.category]

  return (
    <Container maxWidth="xl" component="main" sx={{ px: { xs: 2, sm: 3 }, py: { xs: 4, sm: 6 } }}>
      {/* Breadcrumbs */}
      <Breadcrumbs sx={{ mb: 4 }}>
        <MuiLink component={Link} to="/" color="inherit" underline="hover" variant="body2">
          Главная
        </MuiLink>
        <MuiLink component={Link} to="/catalog" color="inherit" underline="hover" variant="body2">
          Каталог
        </MuiLink>
        <Typography variant="body2" color="text.primary">{p.title}</Typography>
      </Breadcrumbs>

      {/* Main grid */}
      <Grid container spacing={{ xs: 4, md: 6, lg: 8 }}>
        {/* Image */}
        <Grid item xs={12} md={6}>
          <Box
            sx={{
              border: 1,
              borderColor: 'divider',
              borderRadius: 2,
              overflow: 'hidden',
              '&:hover img': { transform: 'scale(1.03)' },
            }}
          >
            <Box
              component="img"
              src={p.image}
              alt={p.title}
              sx={{
                width: '100%',
                objectFit: 'cover',
                aspectRatio: '4/3',
                display: 'block',
                transition: 'transform 0.5s ease',
              }}
            />
          </Box>
        </Grid>

        {/* Info */}
        <Grid item xs={12} md={6}>
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Category + badge */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <Typography
                variant="caption"
                sx={{ textTransform: 'uppercase', letterSpacing: '0.15em', color: 'text.secondary' }}
              >
                {categoryName}
              </Typography>
              {p.badge && (
                <Chip
                  label={p.badge}
                  size="small"
                  color="primary"
                  sx={{ fontWeight: 700, fontSize: 10, height: 20, borderRadius: 1 }}
                />
              )}
            </Box>

            {/* Title */}
            <Typography
              variant="h3"
              fontWeight={700}
              sx={{ lineHeight: 1.15, mb: 1 }}
            >
              {p.title}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>{p.author}</Typography>

            {/* Rating */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
              <Typography variant="body2" fontWeight={700}>{p.rating}</Typography>
              <Rating value={p.rating} precision={0.1} readOnly size="small" />
              <Typography variant="body2" color="text.secondary">
                {p.reviewCount.toLocaleString('ru-RU')} отзывов
              </Typography>
            </Box>

            {/* Description */}
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75, mb: 3 }}>
              {p.description}
            </Typography>

            {/* Meta */}
            <Box sx={{ mb: 3, borderTop: 1, borderColor: 'divider' }}>
              <MetaBlock meta={p.meta} />
            </Box>

            {/* Price */}
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mb: 3 }}>
              <Typography variant="h4" fontWeight={700}>
                {p.price.toLocaleString('ru-RU')} ₽
              </Typography>
              {p.oldPrice && (
                <Typography variant="h6" sx={{ textDecoration: 'line-through' }} color="text.secondary">
                  {p.oldPrice.toLocaleString('ru-RU')} ₽
                </Typography>
              )}
              {discount && (
                <Chip
                  label={`−${discount}%`}
                  color="primary"
                  size="small"
                  sx={{ fontWeight: 700, borderRadius: 1 }}
                />
              )}
            </Box>

            {/* CTA */}
            <Stack direction="row" spacing={1.5}>
              <Button
                variant="contained"
                size="large"
                onClick={handleBuy}
                disableElevation
                sx={{ flex: 1 }}
              >
                Купить сейчас →
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={() => add(p)}
                sx={{ flexShrink: 0 }}
              >
                В корзину
              </Button>
            </Stack>

            {/* Trust */}
            <Stack direction="row" spacing={2} sx={{ mt: 2.5 }}>
              {['🔒 Безопасная оплата', '↩️ Возврат 14 дней'].map(t => (
                <Typography key={t} variant="caption" color="text.secondary">{t}</Typography>
              ))}
            </Stack>
          </Box>
        </Grid>
      </Grid>

      {/* Related */}
      {related.length > 0 && (
        <Box sx={{ mt: 10 }}>
          <Divider sx={{ mb: 5 }} />
          <Typography variant="h4" fontWeight={700} sx={{ mb: 3 }}>Похожие товары</Typography>
          <Grid container spacing={2}>
            {related.map(x => (
              <Grid item xs={12} sm={6} lg={3} key={x.id}>
                <ProductCard product={x} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Container>
  )
}
