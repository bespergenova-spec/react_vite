import { Link } from 'react-router-dom'
import { useCart } from '../store/cartContext'

export default function Cart() {
  const { items, remove, setQty, total, count, clear } = useCart()

  if (items.length === 0) return (
    <main className="max-w-3xl mx-auto px-4 py-24 text-center">
      <div className="text-7xl mb-6">🛒</div>
      <h1 className="text-2xl font-bold text-slate-800 mb-3">Корзина пуста</h1>
      <p className="text-slate-500 mb-8">Добавьте товары из каталога</p>
      <Link
        to="/catalog"
        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-3 rounded-full transition-colors"
      >
        Перейти в каталог
      </Link>
    </main>
  )

  return (
    <main className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Корзина</h1>
      <p className="text-slate-500 mb-8">{count} {count === 1 ? 'товар' : count < 5 ? 'товара' : 'товаров'}</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map(({ product, quantity }) => (
            <div key={product.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex gap-4">
              <Link to={`/product/${product.id}`}>
                <img
                  src={product.image}
                  alt={product.title}
                  className="w-24 h-24 rounded-xl object-cover shrink-0"
                />
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/product/${product.id}`}>
                  <h3 className="font-semibold text-slate-800 hover:text-indigo-600 transition-colors leading-snug">
                    {product.title}
                  </h3>
                </Link>
                <p className="text-sm text-slate-500 mt-0.5">{product.author}</p>
                <div className="flex items-center gap-3 mt-3">
                  <div className="flex items-center gap-2 border border-slate-200 rounded-lg p-1">
                    <button
                      onClick={() => quantity === 1 ? remove(product.id) : setQty(product.id, quantity - 1)}
                      className="w-7 h-7 rounded flex items-center justify-center hover:bg-slate-100 text-slate-600"
                    >
                      −
                    </button>
                    <span className="w-6 text-center font-medium text-sm">{quantity}</span>
                    <button
                      onClick={() => setQty(product.id, quantity + 1)}
                      className="w-7 h-7 rounded flex items-center justify-center hover:bg-slate-100 text-slate-600"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => remove(product.id)}
                    className="text-sm text-slate-400 hover:text-red-500 transition-colors"
                  >
                    Удалить
                  </button>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-lg font-bold text-slate-900">
                  {(product.price * quantity).toLocaleString('ru-RU')} ₽
                </p>
                <p className="text-xs text-slate-400 mt-1">{product.price.toLocaleString('ru-RU')} ₽ / шт</p>
              </div>
            </div>
          ))}

          <button
            onClick={clear}
            className="text-sm text-slate-400 hover:text-slate-600 transition-colors"
          >
            Очистить корзину
          </button>
        </div>

        <div>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sticky top-24">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Итого</h2>
            <div className="space-y-2 text-sm text-slate-600 mb-4">
              <div className="flex justify-between">
                <span>Товаров</span>
                <span>{count} шт.</span>
              </div>
              <div className="flex justify-between">
                <span>Доставка</span>
                <span className="text-green-600 font-medium">Бесплатно</span>
              </div>
              <hr className="border-slate-100 my-2" />
              <div className="flex justify-between text-lg font-bold text-slate-900">
                <span>К оплате</span>
                <span>{total.toLocaleString('ru-RU')} ₽</span>
              </div>
            </div>

            <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-colors mb-3">
              Оформить заказ
            </button>
            <Link
              to="/catalog"
              className="block text-center text-sm text-indigo-600 hover:underline"
            >
              ← Продолжить покупки
            </Link>

            <div className="mt-6 pt-5 border-t border-slate-100 space-y-2">
              {['🔒 Безопасная оплата', '📦 Быстрая доставка', '↩️ Возврат 14 дней'].map(t => (
                <div key={t} className="text-xs text-slate-500 flex items-center gap-2">{t}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
