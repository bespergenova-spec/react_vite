import { Link } from 'react-router-dom'
import { useCart } from '../store/cartContext'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'

export default function Cart() {
  const { items, remove, setQty, total, count, clear } = useCart()

  if (items.length === 0) return (
    <Container maxWidth="sm" sx={{ py: 15, textAlign: 'center' }}>
      <Typography variant="h2" fontWeight={700} sx={{ opacity: 0.1 }}>Пусто</Typography>
      <Typography variant="h6" fontWeight={500} sx={{ mt: 2 }}>Корзина пуста</Typography>
      <Typography variant="body2" color="text.secondary">Добавьте товары из каталога</Typography>
      <Button
        variant="contained"
        component={Link}
        to="/catalog"
        sx={{ mt: 4 }}
        disableElevation
        size="large"
      >
        Перейти в каталог →
      </Button>
    </Container>
  )

  return (
    <Container maxWidth="lg" component="main" sx={{ px: { xs: 2, sm: 3 }, py: { xs: 4, sm: 6 } }}>
      <Box sx={{ mb: 4, pb: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h3" fontWeight={700}>Корзина</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {count} {count === 1 ? 'товар' : count < 5 ? 'товара' : 'товаров'}
        </Typography>
      </Box>

      <Grid container spacing={{ xs: 3, lg: 5 }}>
        {/* Items */}
        <Grid item xs={12} lg={8}>
          <Paper variant="outlined" sx={{ overflow: 'hidden', borderRadius: 2 }}>
            {items.map(({ product, quantity }, i) => (
              <Box key={product.id}>
                <Box sx={{ display: 'flex', gap: 2, p: 2 }}>
                  <Box
                    component={Link}
                    to={`/product/${product.id}`}
                    sx={{ flexShrink: 0, textDecoration: 'none' }}
                  >
                    <Box
                      component="img"
                      src={product.image}
                      alt={product.title}
                      sx={{
                        width: 80,
                        height: 80,
                        objectFit: 'cover',
                        display: 'block',
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1,
                      }}
                    />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      component={Link}
                      to={`/product/${product.id}`}
                      variant="body2"
                      fontWeight={600}
                      sx={{
                        textDecoration: 'none',
                        color: 'text.primary',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        '&:hover': { opacity: 0.7 },
                      }}
                    >
                      {product.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">{product.author}</Typography>
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1.5 }}>
                      <Box
                        sx={{
                          display: 'flex',
                          border: 1,
                          borderColor: 'divider',
                          borderRadius: 1,
                          overflow: 'hidden',
                        }}
                      >
                        <IconButton
                          size="small"
                          onClick={() => quantity === 1 ? remove(product.id) : setQty(product.id, quantity - 1)}
                          sx={{ borderRadius: 0, width: 32, height: 32 }}
                        >
                          <Typography>−</Typography>
                        </IconButton>
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderLeft: 1,
                            borderRight: 1,
                            borderColor: 'divider',
                          }}
                        >
                          <Typography variant="body2" fontWeight={500}>{quantity}</Typography>
                        </Box>
                        <IconButton
                          size="small"
                          onClick={() => setQty(product.id, quantity + 1)}
                          sx={{ borderRadius: 0, width: 32, height: 32 }}
                        >
                          <Typography>+</Typography>
                        </IconButton>
                      </Box>
                      <Button
                        size="small"
                        onClick={() => remove(product.id)}
                        color="inherit"
                        sx={{ color: 'text.secondary', fontSize: 12 }}
                      >
                        Удалить
                      </Button>
                    </Stack>
                  </Box>
                  <Box sx={{ flexShrink: 0, textAlign: 'right' }}>
                    <Typography variant="body2" fontWeight={700}>
                      {(product.price * quantity).toLocaleString('ru-RU')} ₽
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {product.price.toLocaleString('ru-RU')} ₽ / шт
                    </Typography>
                  </Box>
                </Box>
                {i < items.length - 1 && <Divider />}
              </Box>
            ))}
          </Paper>
          <Button
            onClick={clear}
            color="inherit"
            size="small"
            sx={{ mt: 2, color: 'text.secondary', fontSize: 12 }}
          >
            Очистить корзину
          </Button>
        </Grid>

        {/* Summary */}
        <Grid item xs={12} lg={4}>
          <Paper
            variant="outlined"
            sx={{ p: 3, position: 'sticky', top: 80, borderRadius: 2 }}
          >
            <Typography variant="h6" fontWeight={700} gutterBottom>Итого</Typography>
            <Stack spacing={1.5} sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Товаров</Typography>
                <Typography variant="body2">{count} шт.</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Доставка</Typography>
                <Typography variant="body2" color="primary.main" fontWeight={600}>Бесплатно</Typography>
              </Box>
            </Stack>
            <Divider sx={{ mb: 3 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 3 }}>
              <Typography variant="body2" color="text.secondary">К оплате</Typography>
              <Typography variant="h5" fontWeight={700}>{total.toLocaleString('ru-RU')} ₽</Typography>
            </Box>
            <Button
              variant="contained"
              fullWidth
              size="large"
              disableElevation
              sx={{ mb: 1.5 }}
            >
              Оформить заказ →
            </Button>
            <Button
              fullWidth
              component={Link}
              to="/catalog"
              color="inherit"
              size="small"
              sx={{ color: 'text.secondary' }}
            >
              ← Продолжить покупки
            </Button>
            <Divider sx={{ mt: 3, mb: 2 }} />
            <Stack spacing={1}>
              {['🔒 Безопасная оплата', '📦 Быстрая доставка', '↩️ Возврат 14 дней'].map(t => (
                <Typography key={t} variant="caption" color="text.secondary">{t}</Typography>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  )
}
