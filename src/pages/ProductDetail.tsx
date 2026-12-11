import { useParams, Link } from 'react-router-dom'
import { products } from '../data/products'
import { useCart } from '../store/cartContext'
import type { BookMeta, CourseMeta, TrainingMeta } from '../types'
import ProductCard from '../components/ProductCard'

function Stars({ rating }: { rating: number }) {
  return <span className="text-amber-400">{'★'.repeat(Math.floor(rating))}{'☆'.repeat(5 - Math.floor(rating))}</span>
}

function MetaBlock({ meta }: { meta: BookMeta | CourseMeta | TrainingMeta }) {
  if (meta.kind === 'book') return (
    <dl className="grid grid-cols-2 gap-3 text-sm">
      <div><dt className="text-slate-500">Страниц</dt><dd className="font-medium">{meta.pages}</dd></div>
      <div><dt className="text-slate-500">Жанр</dt><dd className="font-medium">{meta.genre}</dd></div>
      <div><dt className="text-slate-500">Издательство</dt><dd className="font-medium">{meta.publisher}</dd></div>
      <div><dt className="text-slate-500">Год</dt><dd className="font-medium">{meta.year}</dd></div>
    </dl>
  )
  if (meta.kind === 'course') return (
    <dl className="grid grid-cols-2 gap-3 text-sm">
      <div><dt className="text-slate-500">Длительность</dt><dd className="font-medium">{meta.duration}</dd></div>
      <div><dt className="text-slate-500">Уроков</dt><dd className="font-medium">{meta.lessons}</dd></div>
      <div><dt className="text-slate-500">Уровень</dt><dd className="font-medium">{meta.level}</dd></div>
      <div><dt className="text-slate-500">Формат</dt><dd className="font-medium">{meta.format}</dd></div>
    </dl>
  )
  return (
    <dl className="grid grid-cols-2 gap-3 text-sm">
      <div><dt className="text-slate-500">Длительность</dt><dd className="font-medium">{meta.duration}</dd></div>
      <div><dt className="text-slate-500">Формат</dt><dd className="font-medium">{meta.format}</dd></div>
      <div><dt className="text-slate-500">Группа</dt><dd className="font-medium">{meta.groupSize}</dd></div>
      <div><dt className="text-slate-500">Ближайший</dt><dd className="font-medium">{meta.nextDate}</dd></div>
    </dl>
  )
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const { add, toggleCart } = useCart()
  const product = products.find(p => p.id === id)

  if (!product) return (
    <div className="max-w-7xl mx-auto px-4 py-24 text-center">
      <div className="text-6xl mb-4">😕</div>
      <h1 className="text-2xl font-bold text-slate-800 mb-4">Товар не найден</h1>
      <Link to="/catalog" className="text-indigo-600 hover:underline">← Вернуться в каталог</Link>
    </div>
  )

  const p = product
  const related = products.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4)

  function handleBuy() {
    add(p)
    toggleCart()
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-10">
      <div className="text-sm text-slate-500 mb-6">
        <Link to="/" className="hover:text-indigo-600">Главная</Link>
        {' / '}
        <Link to="/catalog" className="hover:text-indigo-600">Каталог</Link>
        {' / '}
        <span className="text-slate-800">{product.title}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
        <div className="relative">
          <img
            src={p.image}
            alt={p.title}
            className="w-full rounded-2xl shadow-lg object-cover aspect-[4/3]"
          />
          {p.badge && (
            <span className="absolute top-4 left-4 bg-indigo-600 text-white text-sm font-bold px-3 py-1 rounded-full">
              {p.badge}
            </span>
          )}
        </div>

        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 leading-tight">{p.title}</h1>
          <p className="text-slate-500 mt-1 text-lg">{p.author}</p>

          <div className="flex items-center gap-3 mt-3">
            <Stars rating={p.rating} />
            <span className="text-slate-700 font-medium">{p.rating}</span>
            <span className="text-slate-400 text-sm">({p.reviewCount} отзывов)</span>
          </div>

          <p className="text-slate-600 mt-5 leading-relaxed">{p.description}</p>

          <div className="mt-6 p-4 bg-slate-50 rounded-xl">
            <MetaBlock meta={p.meta} />
          </div>

          <div className="mt-6 flex items-center gap-4">
            <div>
              <span className="text-3xl font-extrabold text-slate-900">
                {p.price.toLocaleString('ru-RU')} ₽
              </span>
              {p.oldPrice && (
                <span className="text-lg text-slate-400 line-through ml-3">
                  {p.oldPrice.toLocaleString('ru-RU')} ₽
                </span>
              )}
            </div>
            {p.oldPrice && (
              <span className="bg-green-100 text-green-700 text-sm font-bold px-2 py-1 rounded-lg">
                −{Math.round((1 - p.price / p.oldPrice) * 100)}%
              </span>
            )}
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={handleBuy}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-colors text-lg"
            >
              Купить сейчас
            </button>
            <button
              onClick={() => add(p)}
              className="border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 font-bold py-3 px-5 rounded-xl transition-colors"
            >
              🛒
            </button>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Похожие товары</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </main>
  )
}
