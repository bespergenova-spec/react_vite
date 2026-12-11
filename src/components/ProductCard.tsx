import { Link } from 'react-router-dom'
import type { Product } from '../types'
import { useCart } from '../store/cartContext'

const categoryIcon: Record<string, string> = {
  book: '📖',
  course: '🎓',
  training: '🏋️',
}

const categoryLabel: Record<string, string> = {
  book: 'Книга',
  course: 'Курс',
  training: 'Тренинг',
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="text-amber-400 text-sm">
      {'★'.repeat(Math.floor(rating))}
      {rating % 1 >= 0.5 ? '½' : ''}
    </span>
  )
}

export default function ProductCard({ product }: { product: Product }) {
  const { add } = useCart()

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col group">
      <Link to={`/product/${product.id}`} className="relative overflow-hidden block">
        <img
          src={product.image}
          alt={product.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {product.badge && (
          <span className="absolute top-3 left-3 bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded-full">
            {product.badge}
          </span>
        )}
        <span className="absolute top-3 right-3 bg-white/90 backdrop-blur text-xs font-medium px-2 py-1 rounded-full text-slate-600">
          {categoryIcon[product.category]} {categoryLabel[product.category]}
        </span>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <Link to={`/product/${product.id}`}>
          <h3 className="font-semibold text-slate-800 leading-snug hover:text-indigo-600 transition-colors line-clamp-2">
            {product.title}
          </h3>
        </Link>
        <p className="text-sm text-slate-500 mt-1">{product.author}</p>

        <div className="flex items-center gap-2 mt-2">
          <Stars rating={product.rating} />
          <span className="text-xs text-slate-400">{product.rating} ({product.reviewCount})</span>
        </div>

        <p className="text-xs text-slate-500 mt-2 line-clamp-2 flex-1">{product.description}</p>

        <div className="mt-4 flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-slate-900">
              {product.price.toLocaleString('ru-RU')} ₽
            </span>
            {product.oldPrice && (
              <span className="text-sm text-slate-400 line-through ml-2">
                {product.oldPrice.toLocaleString('ru-RU')} ₽
              </span>
            )}
          </div>
          <button
            onClick={() => add(product)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors active:scale-95"
          >
            В корзину
          </button>
        </div>
      </div>
    </div>
  )
}
