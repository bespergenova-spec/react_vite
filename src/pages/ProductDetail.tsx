import { useParams, Link } from 'react-router-dom'
import { products } from '../data/products'
import { useCart } from '../store/cartContext'
import type { BookMeta, CourseMeta, TrainingMeta } from '../types'
import ProductCard from '../components/ProductCard'

function MetaRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between items-baseline py-2.5" style={{ borderBottom: '1px solid var(--border)' }}>
      <span className="text-xs uppercase tracking-widest font-medium" style={{ color: 'var(--muted)' }}>{label}</span>
      <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>{value}</span>
    </div>
  )
}

function MetaBlock({ meta }: { meta: BookMeta | CourseMeta | TrainingMeta }) {
  if (meta.kind === 'book') return (
    <div>
      <MetaRow label="Страниц" value={meta.pages} />
      <MetaRow label="Жанр" value={meta.genre} />
      <MetaRow label="Издательство" value={meta.publisher} />
      <MetaRow label="Год" value={meta.year} />
    </div>
  )
  if (meta.kind === 'course') return (
    <div>
      <MetaRow label="Длительность" value={meta.duration} />
      <MetaRow label="Уроков" value={meta.lessons} />
      <MetaRow label="Уровень" value={meta.level} />
      <MetaRow label="Формат" value={meta.format} />
    </div>
  )
  return (
    <div>
      <MetaRow label="Длительность" value={meta.duration} />
      <MetaRow label="Формат" value={meta.format} />
      <MetaRow label="Группа" value={meta.groupSize} />
      <MetaRow label="Ближайший" value={meta.nextDate} />
    </div>
  )
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const { add, toggleCart } = useCart()
  const product = products.find(p => p.id === id)

  if (!product) return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-24 text-center">
      <p className="font-display font-bold text-5xl" style={{ color: 'var(--border)' }}>404</p>
      <p className="text-lg mt-4 font-medium" style={{ color: 'var(--text)' }}>Товар не найден</p>
      <Link to="/catalog" className="mt-6 inline-block text-sm font-medium transition-opacity hover:opacity-60" style={{ color: 'var(--accent)' }}>
        ← Вернуться в каталог
      </Link>
    </main>
  )

  const p = product
  const related = products.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4)

  function handleBuy() {
    add(p)
    toggleCart()
  }

  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : null

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">

      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs mb-8" style={{ color: 'var(--muted)' }}>
        <Link to="/" className="transition-opacity hover:opacity-60">Главная</Link>
        <span>/</span>
        <Link to="/catalog" className="transition-opacity hover:opacity-60">Каталог</Link>
        <span>/</span>
        <span style={{ color: 'var(--text)' }}>{p.title}</span>
      </nav>

      {/* Main grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16">

        {/* Image */}
        <div className="img-scale" style={{ border: '1px solid var(--border)' }}>
          <img
            src={p.image}
            alt={p.title}
            className="w-full object-cover"
            style={{ aspectRatio: '4/3', display: 'block' }}
          />
        </div>

        {/* Info */}
        <div className="flex flex-col">
          {/* Category + badge */}
          <div className="flex items-center gap-3 mb-4">
            <span className="text-[10px] uppercase tracking-[0.2em] font-medium" style={{ color: 'var(--muted)' }}>
              {{ book: 'Книга', course: 'Курс', training: 'Тренинг' }[p.category]}
            </span>
            {p.badge && (
              <span
                className="text-[9px] uppercase tracking-wider font-bold px-2 py-0.5"
                style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                {p.badge}
              </span>
            )}
          </div>

          {/* Title */}
          <h1 className="font-display font-bold leading-tight" style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', color: 'var(--text)' }}>
            {p.title}
          </h1>
          <p className="text-base mt-2" style={{ color: 'var(--muted)' }}>{p.author}</p>

          {/* Rating */}
          <div className="flex items-center gap-2 mt-4">
            <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--text)' }}>{p.rating}</span>
            <span style={{ color: 'var(--accent)' }}>★</span>
            <span className="text-sm" style={{ color: 'var(--muted)' }}>
              {p.reviewCount.toLocaleString('ru-RU')} отзывов
            </span>
          </div>

          {/* Description */}
          <p className="text-sm leading-relaxed mt-5" style={{ color: 'var(--muted)' }}>
            {p.description}
          </p>

          {/* Meta */}
          <div className="mt-6" style={{ borderTop: '1px solid var(--border)' }}>
            <MetaBlock meta={p.meta} />
          </div>

          {/* Price */}
          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-display font-bold tabular-nums" style={{ fontSize: '2rem', color: 'var(--text)' }}>
              {p.price.toLocaleString('ru-RU')} ₽
            </span>
            {p.oldPrice && (
              <span className="text-lg line-through" style={{ color: 'var(--muted)' }}>
                {p.oldPrice.toLocaleString('ru-RU')} ₽
              </span>
            )}
            {discount && (
              <span
                className="text-xs font-bold px-2 py-1"
                style={{ background: 'var(--tag)', color: 'var(--accent)' }}
              >
                −{discount}%
              </span>
            )}
          </div>

          {/* CTA */}
          <div className="mt-5 flex gap-3">
            <button
              onClick={handleBuy}
              className="flex-1 text-sm font-semibold py-3 transition-opacity hover:opacity-80"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
            >
              Купить сейчас →
            </button>
            <button
              onClick={() => add(p)}
              className="text-sm font-medium px-4 py-3 transition-colors"
              style={{ border: '1px solid var(--border)', color: 'var(--text)' }}
            >
              В корзину
            </button>
          </div>

          {/* Trust */}
          <div className="mt-5 flex gap-5 flex-wrap">
            {['🔒 Безопасная оплата', '↩️ Возврат 14 дней'].map(t => (
              <span key={t} className="text-xs" style={{ color: 'var(--muted)' }}>{t}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16 pt-10" style={{ borderTop: '1px solid var(--border)' }}>
          <h2 className="font-display font-bold text-2xl mb-6" style={{ color: 'var(--text)' }}>
            Похожие товары
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 grid-gap-px">
            {related.map(x => <ProductCard key={x.id} product={x} />)}
          </div>
        </section>
      )}

    </main>
  )
}
