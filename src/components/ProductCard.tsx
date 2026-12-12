import { Link } from 'react-router-dom'
import Card from '@mui/material/Card'
import CardMedia from '@mui/material/CardMedia'
import CardContent from '@mui/material/CardContent'
import CardActions from '@mui/material/CardActions'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Box from '@mui/material/Box'
import Rating from '@mui/material/Rating'
import MuiLink from '@mui/material/Link'
import type { Product } from '../types'
import { useCart } from '../store/cartContext'

const categoryLabel: Record<string, string> = {
  book: 'Книга',
  course: 'Курс',
  training: 'Тренинг',
}

export default function ProductCard({ product }: { product: Product }) {
  const { add } = useCart()

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: { xs: 'row', sm: 'column' },
        transition: 'box-shadow 0.2s',
        '&:hover': { boxShadow: 2 },
      }}
    >
      <Box sx={{ flexShrink: 0, width: { xs: 108, sm: '100%' }, overflow: 'hidden' }}>
        <CardMedia
          component="img"
          image={product.image}
          alt={product.title}
          sx={{
            height: { xs: 108, sm: 200 },
            width: { xs: 108, sm: '100%' },
            objectFit: 'cover',
            transition: 'transform 0.4s ease',
            '&:hover': { transform: 'scale(1.04)' },
            cursor: 'pointer',
          }}
          onClick={() => window.location.href = `/product/${product.id}`}
        />
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
        <CardContent sx={{ pb: 0, flex: 1, px: { xs: 1.5, sm: 2 }, pt: { xs: 1.5, sm: 2 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: 10 }}
            >
              {categoryLabel[product.category]}
            </Typography>
            {product.badge && (
              <Chip
                label={product.badge}
                size="small"
                color="primary"
                sx={{ height: 18, fontSize: 9, fontWeight: 700, borderRadius: 1 }}
              />
            )}
          </Box>

          <MuiLink
            component={Link}
            to={`/product/${product.id}`}
            underline="none"
            color="text.primary"
          >
            <Typography
              variant="body2"
              fontWeight={700}
              sx={{
                lineHeight: 1.3,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                '&:hover': { opacity: 0.7 },
                transition: 'opacity 0.15s',
              }}
            >
              {product.title}
            </Typography>
          </MuiLink>

          <Typography variant="caption" color="text.secondary" noWrap display="block" sx={{ mt: 0.5 }}>
            {product.author}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
            <Typography variant="caption" fontWeight={600}>{product.rating}</Typography>
            <Rating value={product.rating} precision={0.1} readOnly size="small" sx={{ fontSize: 12 }} />
            <Typography variant="caption" color="text.secondary">
              ({product.reviewCount.toLocaleString('ru-RU')})
            </Typography>
          </Box>
        </CardContent>

        <CardActions sx={{ pt: 1, px: { xs: 1.5, sm: 2 }, pb: { xs: 1.5, sm: 2 }, justifyContent: 'space-between', flexWrap: 'wrap', gap: 0.5 }}>
          <Box>
            <Typography variant="body2" fontWeight={700} component="span">
              {product.price.toLocaleString('ru-RU')} ₽
            </Typography>
            {product.oldPrice && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ textDecoration: 'line-through', ml: 1 }}
              >
                {product.oldPrice.toLocaleString('ru-RU')} ₽
              </Typography>
            )}
          </Box>
          <Button
            size="small"
            variant="contained"
            onClick={() => add(product)}
            disableElevation
            sx={{ fontSize: 11, px: 1.5, py: 0.5, minWidth: 0, flexShrink: 0 }}
          >
            + В корзину
          </Button>
        </CardActions>
      </Box>
    </Card>
  )
}
