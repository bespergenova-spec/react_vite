import { Link } from 'react-router-dom'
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
    <article className="card-article flex flex-row sm:flex-col h-full">
      {/* Image */}
      <Link to={`/product/${product.id}`} className="img-scale card-img-link block">
        <img src={product.image} alt={product.title} className="card-img" />
      </Link>

      {/* Content */}
      <div className="flex flex-col flex-1 p-3 sm:p-4 min-w-0">
        {/* Category + badge */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span
            className="text-[10px] uppercase tracking-[0.15em] font-medium"
            style={{ color: 'var(--muted)' }}
          >
            {categoryLabel[product.category]}
          </span>
          {product.badge && (
            <span
              className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 shrink-0"
              style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
            >
              {product.badge}
            </span>
          )}
        </div>

        {/* Title + author */}
        <Link to={`/product/${product.id}`} className="flex-1 min-w-0">
          <h3
            className="font-display font-bold text-sm sm:text-base leading-tight line-clamp-2 transition-opacity hover:opacity-60"
            style={{ color: 'var(--text)' }}
          >
            {product.title}
          </h3>
          <p className="text-xs mt-1 truncate" style={{ color: 'var(--muted)' }}>
            {product.author}
          </p>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mt-2">
          <span className="text-[11px] font-semibold tabular-nums" style={{ color: 'var(--text)' }}>
            {product.rating}
          </span>
          <span className="text-[11px]" style={{ color: 'var(--accent)' }}>★</span>
          <span className="text-[10px]" style={{ color: 'var(--muted)' }}>
            ({product.reviewCount.toLocaleString('ru-RU')})
          </span>
        </div>

        {/* Price + CTA */}
        <div className="mt-3 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--text)' }}>
              {product.price.toLocaleString('ru-RU')} ₽
            </span>
            {product.oldPrice && (
              <span className="text-xs line-through" style={{ color: 'var(--muted)' }}>
                {product.oldPrice.toLocaleString('ru-RU')} ₽
              </span>
            )}
          </div>
          <button
            onClick={() => add(product)}
            className="text-[11px] font-semibold px-2.5 py-1.5 transition-opacity hover:opacity-70 shrink-0"
            style={{ background: 'var(--text)', color: 'var(--bg)' }}
          >
            + В корзину
          </button>
        </div>
      </div>
    </article>
  )
}
