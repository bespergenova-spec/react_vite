import { Link } from 'react-router-dom'
import { products } from '../data/products'
import ProductCard from '../components/ProductCard'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Divider from '@mui/material/Divider'
import Chip from '@mui/material/Chip'
import TextField from '@mui/material/TextField'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'

const featured = products.filter(p => p.badge).slice(0, 4)
const newest = [...products].reverse().slice(0, 4)

const categories = [
  { id: 'book', label: 'Книги', count: '2 400+', note: 'Бестселлеры и классика' },
  { id: 'course', label: 'Курсы', count: '380+', note: 'Онлайн-обучение' },
  { id: 'training', label: 'Тренинги', count: '120+', note: 'Живые программы' },
]

export default function Home() {
  return (
    <Box component="main">

      {/* Hero */}
      <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3 }, pt: { xs: 4, sm: 6 }, pb: { xs: 6, sm: 8 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4, pb: 2.5, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: '0.2em', color: 'text.secondary' }}>
            Книги · Курсы · Тренинги
          </Typography>
          <Chip label="Скидки до 40%" color="primary" size="small" sx={{ fontWeight: 700, fontSize: 11 }} />
        </Box>

        <Grid container spacing={{ xs: 4, md: 8 }} alignItems="flex-end">
          <Grid item xs={12} md={6}>
            <Typography
              variant="h1"
              sx={{
                fontWeight: 900,
                lineHeight: 0.95,
                letterSpacing: '-0.02em',
                fontSize: 'clamp(3rem, 10vw, 6.5rem)',
              }}
            >
              Знания,<br />которые<br />меняют<br />людей
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Stack spacing={3}>
              <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.75, fontSize: { sm: '1.1rem' } }}>
                Всё для профессионального роста — от бестселлеров до интенсивных живых тренингов.
              </Typography>
              <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                <Button
                  variant="contained"
                  component={Link}
                  to="/catalog"
                  disableElevation
                  size="large"
                >
                  Смотреть каталог →
                </Button>
                <Button
                  variant="outlined"
                  component={Link}
                  to="/catalog?cat=course"
                  size="large"
                >
                  Курсы со скидкой
                </Button>
              </Stack>
              <Divider />
              <Stack direction="row" spacing={{ xs: 3, sm: 5 }}>
                {[{ n: '2 400+', l: 'Книг' }, { n: '380+', l: 'Курсов' }, { n: '95K+', l: 'Клиентов' }].map(s => (
                  <Box key={s.l}>
                    <Typography variant="h5" fontWeight={700}>{s.n}</Typography>
                    <Typography variant="caption" color="text.secondary">{s.l}</Typography>
                  </Box>
                ))}
              </Stack>
            </Stack>
          </Grid>
        </Grid>
      </Container>

      {/* Categories */}
      <Divider />
      <Container maxWidth="xl" disableGutters>
        <Grid container>
          {categories.map((cat, i) => (
            <Grid item xs={12} sm={4} key={cat.id}>
              <Box
                component={Link}
                to={`/catalog?cat=${cat.id}`}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  px: 3,
                  py: { xs: 3, sm: 5 },
                  textDecoration: 'none',
                  color: 'text.primary',
                  borderRight: i < 2 ? { sm: 1 } : 0,
                  borderBottom: i < 2 ? { xs: 1, sm: 0 } : 0,
                  borderColor: 'divider',
                  transition: 'background 0.15s',
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <Box>
                  <Typography variant="h5" fontWeight={700}>{cat.label}</Typography>
                  <Typography variant="caption" color="text.secondary">{cat.note}</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0, ml: 2 }}>
                  {cat.count} →
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Container>
      <Divider />

      {/* Featured */}
      <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3 }, py: { xs: 5, sm: 7 } }}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4" fontWeight={700}>Хиты продаж</Typography>
          <Button
            component={Link}
            to="/catalog"
            color="inherit"
            size="small"
            sx={{ color: 'text.secondary' }}
          >
            Все →
          </Button>
        </Box>
        <Grid container spacing={2}>
          {featured.map(p => (
            <Grid item xs={12} sm={6} lg={3} key={p.id}>
              <ProductCard product={p} />
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Promo */}
      <Box sx={{ bgcolor: 'background.paper', borderTop: 1, borderBottom: 1, borderColor: 'divider' }}>
        <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3 }, py: { xs: 4, sm: 5 } }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { sm: 'center' },
              justifyContent: 'space-between',
              gap: 3,
            }}
          >
            <Box>
              <Typography variant="overline" color="primary.main" fontWeight={700}>Акция месяца</Typography>
              <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5 }}>−30% на все курсы</Typography>
              <Typography variant="body2" color="text.secondary">До конца декабря 2024</Typography>
            </Box>
            <Button
              variant="contained"
              component={Link}
              to="/catalog?cat=course"
              size="large"
              disableElevation
              sx={{ flexShrink: 0 }}
            >
              Смотреть курсы →
            </Button>
          </Box>
        </Container>
      </Box>

      {/* New arrivals */}
      <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3 }, py: { xs: 5, sm: 7 } }}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4" fontWeight={700}>Новинки</Typography>
          <Button
            component={Link}
            to="/catalog"
            color="inherit"
            size="small"
            sx={{ color: 'text.secondary' }}
          >
            Все →
          </Button>
        </Box>
        <Grid container spacing={2}>
          {newest.map(p => (
            <Grid item xs={12} sm={6} lg={3} key={p.id}>
              <ProductCard product={p} />
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Newsletter */}
      <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 6, sm: 10 } }}>
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 3, sm: 5 },
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { sm: 'center' },
            gap: 3,
          }}
        >
          <Box flex={1}>
            <Typography variant="h6" fontWeight={700}>Скидка 10% на первый заказ</Typography>
            <Typography variant="body2" color="text.secondary">
              Подпишитесь на рассылку и получите промокод
            </Typography>
          </Box>
          <Stack
            component="form"
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
            onSubmit={(e: React.FormEvent) => e.preventDefault()}
          >
            <TextField
              placeholder="Ваш email"
              type="email"
              size="small"
              sx={{ width: { xs: '100%', sm: 220 } }}
            />
            <Button variant="contained" type="submit" disableElevation>
              Подписаться
            </Button>
          </Stack>
        </Paper>
      </Container>

    </Box>
  )
}
