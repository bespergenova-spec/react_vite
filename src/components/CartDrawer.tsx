import { useNavigate } from 'react-router-dom'
import { useCart } from '../store/cartContext'

function IconX() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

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
      {/* Overlay */}
      <div
        className="fixed inset-0 z-40"
        style={{ background: 'rgba(0,0,0,0.5)' }}
        onClick={toggleCart}
      />

      {/* Drawer */}
      <div
        className="fixed right-0 top-0 h-full w-full max-w-sm z-50 flex flex-col"
        style={{ background: 'var(--surface)', borderLeft: '1px solid var(--border)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
          <span className="font-display font-bold text-lg" style={{ color: 'var(--text)' }}>
            Корзина{count > 0 && <span style={{ color: 'var(--muted)' }}> · {count}</span>}
          </span>
          <button
            onClick={toggleCart}
            className="opacity-50 hover:opacity-100 transition-opacity p-1"
            style={{ color: 'var(--text)' }}
          >
            <IconX />
          </button>
        </div>

        {/* Empty */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 px-5" style={{ color: 'var(--muted)' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <p className="text-sm">Корзина пуста</p>
            <button onClick={toggleCart} className="text-sm font-medium transition-opacity hover:opacity-60" style={{ color: 'var(--accent)' }}>
              Перейти в каталог
            </button>
          </div>
        ) : (
          <>
            {/* Items */}
            <ul className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex gap-3">
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-16 h-16 object-cover shrink-0"
                    style={{ border: '1px solid var(--border)' }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium line-clamp-2 leading-snug" style={{ color: 'var(--text)' }}>
                      {product.title}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{product.author}</p>

                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => quantity === 1 ? remove(product.id) : setQty(product.id, quantity - 1)}
                        className="w-6 h-6 flex items-center justify-center text-sm font-medium transition-opacity hover:opacity-60"
                        style={{ border: '1px solid var(--border)', color: 'var(--text)' }}
                      >
                        −
                      </button>
                      <span className="text-sm font-medium w-5 text-center tabular-nums" style={{ color: 'var(--text)' }}>
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQty(product.id, quantity + 1)}
                        className="w-6 h-6 flex items-center justify-center text-sm font-medium transition-opacity hover:opacity-60"
                        style={{ border: '1px solid var(--border)', color: 'var(--text)' }}
                      >
                        +
                      </button>
                      <button
                        onClick={() => remove(product.id)}
                        className="ml-2 text-xs transition-opacity hover:opacity-60"
                        style={{ color: 'var(--muted)' }}
                      >
                        удалить
                      </button>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--text)' }}>
                      {(product.price * quantity).toLocaleString('ru-RU')} ₽
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            {/* Footer */}
            <div className="px-5 py-5 space-y-3" style={{ borderTop: '1px solid var(--border)' }}>
              <div className="flex justify-between items-baseline">
                <span className="text-sm" style={{ color: 'var(--muted)' }}>Итого</span>
                <span className="text-xl font-bold font-display tabular-nums" style={{ color: 'var(--text)' }}>
                  {total.toLocaleString('ru-RU')} ₽
                </span>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full text-sm font-semibold py-3 transition-opacity hover:opacity-80"
                style={{ background: 'var(--text)', color: 'var(--bg)' }}
              >
                Оформить заказ →
              </button>
              <button
                onClick={clear}
                className="w-full text-xs transition-opacity hover:opacity-60"
                style={{ color: 'var(--muted)' }}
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
