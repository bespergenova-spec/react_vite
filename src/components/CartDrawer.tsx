import { useNavigate } from 'react-router-dom'
import Drawer from '@mui/material/Drawer'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import CloseIcon from '@mui/icons-material/Close'
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined'
import { useCart } from '../store/cartContext'

export default function CartDrawer() {
  const { items, isOpen, toggleCart, remove, setQty, total, count, clear } = useCart()
  const navigate = useNavigate()

  function handleCheckout() {
    toggleCart()
    navigate('/cart')
  }

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={toggleCart}
      PaperProps={{ sx: { width: { xs: '100%', sm: 400 } } }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2.5,
            py: 2,
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            Корзина
            {count > 0 && (
              <Typography component="span" color="text.secondary"> · {count}</Typography>
            )}
          </Typography>
          <IconButton onClick={toggleCart} size="small" edge="end">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {items.length === 0 ? (
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              color: 'text.secondary',
            }}
          >
            <ShoppingBagOutlinedIcon sx={{ fontSize: 56, opacity: 0.25 }} />
            <Typography variant="body2">Корзина пуста</Typography>
            <Button onClick={toggleCart} color="primary" size="small">
              Перейти в каталог
            </Button>
          </Box>
        ) : (
          <>
            <Box
              component="ul"
              sx={{
                flex: 1,
                overflowY: 'auto',
                m: 0,
                p: 0,
                listStyle: 'none',
                px: 2.5,
                py: 2,
                display: 'flex',
                flexDirection: 'column',
                gap: 2.5,
              }}
            >
              {items.map(({ product, quantity }) => (
                <Box component="li" key={product.id} sx={{ display: 'flex', gap: 2 }}>
                  <Box
                    component="img"
                    src={product.image}
                    alt={product.title}
                    sx={{
                      width: 64,
                      height: 64,
                      objectFit: 'cover',
                      flexShrink: 0,
                      border: 1,
                      borderColor: 'divider',
                      borderRadius: 1,
                    }}
                  />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      variant="body2"
                      fontWeight={500}
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        lineHeight: 1.3,
                      }}
                    >
                      {product.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">{product.author}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => quantity === 1 ? remove(product.id) : setQty(product.id, quantity - 1)}
                        sx={{ width: 26, height: 26, border: 1, borderColor: 'divider', borderRadius: 1 }}
                      >
                        <Typography fontSize={16} lineHeight={1}>−</Typography>
                      </IconButton>
                      <Typography
                        variant="body2"
                        fontWeight={500}
                        sx={{ width: 24, textAlign: 'center' }}
                      >
                        {quantity}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => setQty(product.id, quantity + 1)}
                        sx={{ width: 26, height: 26, border: 1, borderColor: 'divider', borderRadius: 1 }}
                      >
                        <Typography fontSize={16} lineHeight={1}>+</Typography>
                      </IconButton>
                      <Button
                        size="small"
                        onClick={() => remove(product.id)}
                        color="inherit"
                        sx={{ fontSize: 11, color: 'text.secondary', ml: 0.5, minWidth: 0 }}
                      >
                        удалить
                      </Button>
                    </Box>
                  </Box>
                  <Typography variant="body2" fontWeight={700} sx={{ flexShrink: 0 }}>
                    {(product.price * quantity).toLocaleString('ru-RU')} ₽
                  </Typography>
                </Box>
              ))}
            </Box>

            <Divider />
            <Box sx={{ px: 2.5, py: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <Typography variant="body2" color="text.secondary">Итого</Typography>
                <Typography variant="h6" fontWeight={700}>
                  {total.toLocaleString('ru-RU')} ₽
                </Typography>
              </Box>
              <Button variant="contained" fullWidth onClick={handleCheckout} disableElevation size="large">
                Оформить заказ →
              </Button>
              <Button
                fullWidth
                onClick={clear}
                color="inherit"
                size="small"
                sx={{ color: 'text.secondary', fontSize: 12 }}
              >
                Очистить корзину
              </Button>
            </Box>
          </>
        )}
      </Box>
    </Drawer>
  )
}
