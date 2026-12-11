import { useCart } from '../store/cartContext'
import { useNavigate } from 'react-router-dom'

export default function CartDrawer() {
  const { items, isOpen, toggleCart, remove, setQty, total, count, clear } = useCart()
  const navigate = useNavigate()

  if (!isOpen) return null

  function handleCheckout() {
    toggleCart()
    navigate('/cart')
  }

  return (
    <>
      <div
        className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm"
        onClick={toggleCart}
      />
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-800">
            Корзина {count > 0 && <span className="text-indigo-600">({count})</span>}
          </h2>
          <button
            onClick={toggleCart}
            className="text-slate-400 hover:text-slate-700 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-slate-400">
            <span className="text-6xl">🛒</span>
            <p className="text-lg">Корзина пуста</p>
            <button
              onClick={toggleCart}
              className="text-indigo-600 text-sm hover:underline"
            >
              Перейти в каталог
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex gap-3">
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-16 h-16 rounded-lg object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 line-clamp-2 leading-snug">
                      {product.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{product.author}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => quantity === 1 ? remove(product.id) : setQty(product.id, quantity - 1)}
                        className="w-6 h-6 rounded border border-slate-300 text-slate-600 hover:border-indigo-500 hover:text-indigo-600 flex items-center justify-center text-sm"
                      >
                        −
                      </button>
                      <span className="text-sm font-medium w-5 text-center">{quantity}</span>
                      <button
                        onClick={() => setQty(product.id, quantity + 1)}
                        className="w-6 h-6 rounded border border-slate-300 text-slate-600 hover:border-indigo-500 hover:text-indigo-600 flex items-center justify-center text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-slate-800">
                      {(product.price * quantity).toLocaleString('ru-RU')} ₽
                    </p>
                    <button
                      onClick={() => remove(product.id)}
                      className="text-xs text-slate-400 hover:text-red-500 mt-1"
                    >
                      Удалить
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="px-6 py-4 border-t border-slate-200 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Итого:</span>
                <span className="text-xl font-bold text-slate-900">
                  {total.toLocaleString('ru-RU')} ₽
                </span>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-colors"
              >
                Оформить заказ
              </button>
              <button
                onClick={clear}
                className="w-full text-sm text-slate-400 hover:text-slate-600"
              >
                Очистить корзину
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
