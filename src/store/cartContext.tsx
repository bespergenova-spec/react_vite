import { createContext, useContext, useEffect, useReducer, useState, type ReactNode } from 'react'
import { products } from '../data/products'
import type { Product } from '../types'

type Action =
  | { type: 'ADD'; product: Product }
  | { type: 'REMOVE'; id: string }
  | { type: 'CLEAR' }

type CartContextValue = {
  items: Product[]
  isOpen: boolean
  add: (product: Product) => void
  remove: (id: string) => void
  clear: () => void
  toggleCart: () => void
  count: number
}

const STORAGE_KEY = 'cart'

const CartContext = createContext<CartContextValue | null>(null)

/** Электронная книга нужна в одном экземпляре, поэтому количества нет. */
function reducer(items: Product[], action: Action): Product[] {
  switch (action.type) {
    case 'ADD':
      return items.some(p => p.id === action.product.id) ? items : [...items, action.product]
    case 'REMOVE':
      return items.filter(p => p.id !== action.id)
    case 'CLEAR':
      return []
  }
}

/** В хранилище лежат только id, сами товары берутся из каталога. */
function loadItems(): Product[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(saved)) return []
    return products.filter(p => saved.includes(p.id))
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(reducer, undefined, loadItems)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.map(p => p.id)))
  }, [items])

  const count = items.length

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        add: p => dispatch({ type: 'ADD', product: p }),
        remove: id => dispatch({ type: 'REMOVE', id }),
        clear: () => dispatch({ type: 'CLEAR' }),
        toggleCart: () => setIsOpen(open => !open),
        count,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
