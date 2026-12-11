import { Link } from 'react-router-dom'
import { useCart } from '../store/cartContext'

export default function Cart() {
  const { items, remove, setQty, total, count, clear } = useCart()

  if (items.length === 0) return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center">
      <p className="font-display font-bold text-5xl" style={{ color: 'var(--border)' }}>Пусто</p>
      <p className="text-lg mt-4 font-medium" style={{ color: 'var(--text)' }}>Корзина пуста</p>
      <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>Добавьте товары из каталога</p>
      <Link
        to="/catalog"
        className="mt-8 inline-block text-sm font-semibold px-6 py-3 transition-opacity hover:opacity-80"
        style={{ background: 'var(--text)', color: 'var(--bg)' }}
      >
        Перейти в каталог →
      </Link>
    </main>
  )

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">

      {/* Title */}
      <div className="mb-8 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
        <h1 className="font-display font-bold text-3xl sm:text-4xl" style={{ color: 'var(--text)' }}>Корзина</h1>
        <p className="text-sm mt-1.5" style={{ color: 'var(--muted)' }}>
          {count} {count === 1 ? 'товар' : count < 5 ? 'товара' : 'товаров'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">

        {/* Items */}
        <div className="lg:col-span-2">
          <ul className="space-y-0" style={{ border: '1px solid var(--border)' }}>
            {items.map(({ product, quantity }, i) => (
              <li
                key={product.id}
                className="flex gap-4 p-4"
                style={{ borderBottom: i < items.length - 1 ? '1px solid var(--border)' : undefined }}
              >
                <Link to={`/product/${product.id}`} className="shrink-0">
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-20 h-20 object-cover"
                    style={{ border: '1px solid var(--border)' }}
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${product.id}`}>
                    <h3
                      className="text-sm font-semibold leading-snug line-clamp-2 transition-opacity hover:opacity-60"
                      style={{ color: 'var(--text)' }}
                    >
                      {product.title}
                    </h3>
                  </Link>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{product.author}</p>

                  <div className="flex items-center gap-3 mt-3">
                    <div
                      className="flex items-center"
                      style={{ border: '1px solid var(--border)' }}
                    >
                      <button
                        onClick={() => quantity === 1 ? remove(product.id) : setQty(product.id, quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-sm transition-opacity hover:opacity-50"
                        style={{ color: 'var(--text)' }}
                      >
                        −
                      </button>
                      <span
                        className="w-8 h-8 flex items-center justify-center text-sm font-medium tabular-nums"
                        style={{ color: 'var(--text)', borderLeft: '1px solid var(--border)', borderRight: '1px solid var(--border)' }}
                      >
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQty(product.id, quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-sm transition-opacity hover:opacity-50"
                        style={{ color: 'var(--text)' }}
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => remove(product.id)}
                      className="text-xs transition-opacity hover:opacity-50"
                      style={{ color: 'var(--muted)' }}
                    >
                      Удалить
                    </button>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--text)' }}>
                    {(product.price * quantity).toLocaleString('ru-RU')} ₽
                  </span>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                    {product.price.toLocaleString('ru-RU')} ₽ / шт
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <button
            onClick={clear}
            className="mt-4 text-xs transition-opacity hover:opacity-50"
            style={{ color: 'var(--muted)' }}
          >
            Очистить корзину
          </button>
        </div>

        {/* Summary */}
        <div>
          <div
            className="p-5"
            style={{ border: '1px solid var(--border)', position: 'sticky', top: '80px' }}
          >
            <h2 className="font-display font-bold text-lg mb-5" style={{ color: 'var(--text)' }}>Итого</h2>

            <div className="space-y-3 text-sm" style={{ color: 'var(--muted)' }}>
              <div className="flex justify-between">
                <span>Товаров</span>
                <span style={{ color: 'var(--text)' }}>{count} шт.</span>
              </div>
              <div className="flex justify-between">
                <span>Доставка</span>
                <span style={{ color: 'var(--accent)' }}>Бесплатно</span>
              </div>
            </div>

            <div
              className="flex justify-between items-baseline mt-5 pt-5 mb-5"
              style={{ borderTop: '1px solid var(--border)' }}
            >
              <span className="text-sm font-medium" style={{ color: 'var(--muted)' }}>К оплате</span>
              <span className="font-display font-bold text-2xl tabular-nums" style={{ color: 'var(--text)' }}>
                {total.toLocaleString('ru-RU')} ₽
              </span>
            </div>

            <button
              className="w-full text-sm font-semibold py-3 transition-opacity hover:opacity-80 mb-3"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
            >
              Оформить заказ →
            </button>
            <Link
              to="/catalog"
              className="block text-center text-xs transition-opacity hover:opacity-50"
              style={{ color: 'var(--muted)' }}
            >
              ← Продолжить покупки
            </Link>

            {/* Trust */}
            <div
              className="mt-5 pt-5 space-y-2"
              style={{ borderTop: '1px solid var(--border)' }}
            >
              {['🔒 Безопасная оплата', '📦 Быстрая доставка', '↩️ Возврат 14 дней'].map(t => (
                <p key={t} className="text-xs" style={{ color: 'var(--muted)' }}>{t}</p>
              ))}
            </div>
          </div>
        </div>

      </div>
    </main>
  )
}
