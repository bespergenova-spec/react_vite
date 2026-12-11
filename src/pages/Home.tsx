import { Link } from 'react-router-dom'
import { products } from '../data/products'
import ProductCard from '../components/ProductCard'

const stats = [
  { label: 'Книг', value: '2 400+', icon: '📖' },
  { label: 'Курсов', value: '380+', icon: '🎓' },
  { label: 'Тренингов', value: '120+', icon: '🏋️' },
  { label: 'Довольных клиентов', value: '95 000+', icon: '❤️' },
]

const categories = [
  { id: 'book', label: 'Книги', icon: '📖', desc: 'Бестселлеры и классика', color: 'from-indigo-500 to-indigo-700' },
  { id: 'course', label: 'Курсы', icon: '🎓', desc: 'Онлайн-обучение', color: 'from-violet-500 to-violet-700' },
  { id: 'training', label: 'Тренинги', icon: '🏋️', desc: 'Живые программы', color: 'from-amber-500 to-amber-700' },
]

export default function Home() {
  const featured = products.filter(p => p.badge).slice(0, 4)
  const newest = products.slice(-4).reverse()

  return (
    <main>
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-violet-900 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
            Знания, которые<br />
            <span className="text-amber-400">меняют жизнь</span>
          </h1>
          <p className="text-indigo-200 text-lg md:text-xl mb-10 max-w-2xl mx-auto">
            Книги, онлайн-курсы и тренинги для профессионального и личностного роста.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/catalog"
              className="bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold px-8 py-3 rounded-full transition-colors text-lg"
            >
              Смотреть каталог
            </Link>
            <Link
              to="/catalog?cat=course"
              className="border-2 border-white/40 hover:border-white text-white px-8 py-3 rounded-full transition-colors text-lg"
            >
              Курсы со скидкой
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(s => (
            <div key={s.label} className="text-center">
              <div className="text-3xl mb-1">{s.icon}</div>
              <div className="text-2xl font-extrabold text-indigo-700">{s.value}</div>
              <div className="text-sm text-slate-500">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Категории</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.map(c => (
            <Link
              key={c.id}
              to={`/catalog?cat=${c.id}`}
              className={`bg-gradient-to-br ${c.color} rounded-2xl p-8 text-white flex items-center gap-5 hover:scale-[1.02] transition-transform shadow-lg`}
            >
              <span className="text-5xl">{c.icon}</span>
              <div>
                <div className="text-xl font-bold">{c.label}</div>
                <div className="text-white/70 text-sm mt-1">{c.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="max-w-7xl mx-auto px-4 pb-14">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Хиты продаж</h2>
          <Link to="/catalog" className="text-indigo-600 text-sm font-medium hover:underline">
            Все →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* Banner */}
      <section className="max-w-7xl mx-auto px-4 pb-14">
        <div className="bg-gradient-to-r from-amber-50 to-amber-100 border border-amber-200 rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-center gap-6">
          <div className="text-5xl">🎁</div>
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-slate-800">Скидка 30% на все курсы</h3>
            <p className="text-slate-600 mt-1">До конца месяца — прокачай навыки по лучшей цене.</p>
          </div>
          <Link
            to="/catalog?cat=course"
            className="bg-amber-500 hover:bg-amber-400 text-white font-bold px-8 py-3 rounded-full transition-colors shrink-0"
          >
            Смотреть курсы
          </Link>
        </div>
      </section>

      {/* Newest */}
      <section className="max-w-7xl mx-auto px-4 pb-14">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Новинки</h2>
          <Link to="/catalog" className="text-indigo-600 text-sm font-medium hover:underline">
            Все →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newest.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </main>
  )
}
