import { Link } from 'react-router-dom'
import { products } from '../data/products'
import ProductCard from '../components/ProductCard'

const featured = products.filter(p => p.badge).slice(0, 4)
const newest = [...products].reverse().slice(0, 4)

const categories = [
  { id: 'book', label: 'Книги', count: '2 400+', note: 'Бестселлеры и классика' },
  { id: 'course', label: 'Курсы', count: '380+', note: 'Онлайн-обучение' },
  { id: 'training', label: 'Тренинги', count: '120+', note: 'Живые программы' },
]

export default function Home() {
  return (
    <main>

      {/* ── Hero ────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-12 sm:pb-16">
        {/* Eyebrow */}
        <div className="flex items-center gap-3 mb-8 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
          <span className="text-[11px] uppercase tracking-[0.2em] font-medium" style={{ color: 'var(--muted)' }}>
            Книги · Курсы · Тренинги
          </span>
          <span className="text-[11px] px-2 py-0.5 font-semibold" style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}>
            Скидки до 40%
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-end">
          {/* Display heading */}
          <h1
            className="font-display font-black leading-[0.92] tracking-tight"
            style={{ fontSize: 'clamp(3.2rem, 10vw, 6.5rem)', color: 'var(--text)' }}
          >
            Знания,<br />которые<br />меняют<br />жизнь
          </h1>

          {/* Right column */}
          <div className="flex flex-col gap-6">
            <p className="text-base sm:text-lg leading-relaxed" style={{ color: 'var(--muted)' }}>
              Всё для профессионального роста — от бестселлеров до интенсивных живых тренингов.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/catalog"
                className="inline-flex items-center gap-1.5 text-sm font-semibold px-5 py-2.5 transition-opacity hover:opacity-75"
                style={{ background: 'var(--text)', color: 'var(--bg)' }}
              >
                Смотреть каталог →
              </Link>
              <Link
                to="/catalog?cat=course"
                className="inline-flex items-center text-sm font-medium px-5 py-2.5 transition-colors"
                style={{ border: '1px solid var(--border)', color: 'var(--text)' }}
              >
                Курсы со скидкой
              </Link>
            </div>

            {/* Stats row */}
            <div
              className="flex gap-6 sm:gap-10 pt-5"
              style={{ borderTop: '1px solid var(--border)' }}
            >
              {[
                { n: '2 400+', l: 'Книг' },
                { n: '380+', l: 'Курсов' },
                { n: '95K+', l: 'Клиентов' },
              ].map(s => (
                <div key={s.l}>
                  <div className="font-display font-bold text-2xl tabular-nums" style={{ color: 'var(--text)' }}>
                    {s.n}
                  </div>
                  <div className="text-xs mt-0.5 font-medium" style={{ color: 'var(--muted)' }}>
                    {s.l}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Categories ──────────────────────────────────────────── */}
      <section style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto">
          <div
            className="grid grid-cols-1 sm:grid-cols-3"
            style={{ '--col-border': 'var(--border)' } as React.CSSProperties}
          >
            {categories.map((cat, i) => (
              <Link
                key={cat.id}
                to={`/catalog?cat=${cat.id}`}
                className="group flex items-start sm:items-center justify-between px-6 py-7 sm:py-10 transition-colors"
                style={{
                  borderBottom: i < 2 ? '1px solid var(--border)' : undefined,
                  borderRight: i < 2 ? undefined : undefined,
                  color: 'var(--text)',
                  borderLeft: i > 0 ? '1px solid var(--border)' : undefined,
                }}
              >
                <div>
                  <div
                    className="font-display font-bold text-2xl sm:text-3xl transition-opacity group-hover:opacity-50"
                    style={{ color: 'var(--text)' }}
                  >
                    {cat.label}
                  </div>
                  <div className="text-xs mt-1 font-medium" style={{ color: 'var(--muted)' }}>
                    {cat.note}
                  </div>
                </div>
                <div className="text-sm font-medium tabular-nums ml-4 shrink-0 mt-1 sm:mt-0" style={{ color: 'var(--muted)' }}>
                  {cat.count} →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured products ───────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="font-display font-bold text-2xl sm:text-3xl" style={{ color: 'var(--text)' }}>
            Хиты продаж
          </h2>
          <Link
            to="/catalog"
            className="text-sm font-medium transition-opacity hover:opacity-50"
            style={{ color: 'var(--muted)' }}
          >
            Все →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 grid-gap-px">
          {featured.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* ── Promo banner ────────────────────────────────────────── */}
      <section style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <span
              className="text-[10px] uppercase tracking-[0.2em] font-semibold"
              style={{ color: 'var(--accent)' }}
            >
              Акция месяца
            </span>
            <h3 className="font-display font-bold text-2xl sm:text-3xl mt-1.5" style={{ color: 'var(--text)' }}>
              −30% на все курсы
            </h3>
            <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
              До конца декабря 2024
            </p>
          </div>
          <Link
            to="/catalog?cat=course"
            className="text-sm font-semibold px-6 py-3 shrink-0 transition-opacity hover:opacity-80"
            style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
          >
            Смотреть курсы →
          </Link>
        </div>
      </section>

      {/* ── New arrivals ────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="font-display font-bold text-2xl sm:text-3xl" style={{ color: 'var(--text)' }}>
            Новинки
          </h2>
          <Link
            to="/catalog"
            className="text-sm font-medium transition-opacity hover:opacity-50"
            style={{ color: 'var(--muted)' }}
          >
            Все →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 grid-gap-px">
          {newest.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* ── Newsletter ──────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div
          className="flex flex-col sm:flex-row items-start sm:items-center gap-5 px-6 sm:px-10 py-8 sm:py-10"
          style={{ border: '1px solid var(--border)' }}
        >
          <div className="flex-1">
            <h3 className="font-display font-bold text-xl" style={{ color: 'var(--text)' }}>
              Скидка 10% на первый заказ
            </h3>
            <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
              Подпишитесь на рассылку и получите промокод
            </p>
          </div>
          <form className="flex gap-2 w-full sm:w-auto" onSubmit={e => e.preventDefault()}>
            <input
              type="email"
              placeholder="Ваш email"
              className="flex-1 sm:w-56 text-sm px-3 py-2.5"
              style={{
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'var(--text)',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              className="text-sm font-semibold px-5 py-2.5 shrink-0 transition-opacity hover:opacity-75"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
            >
              Подписаться
            </button>
          </form>
        </div>
      </section>

    </main>
  )
}
