import { createContext, useContext, useReducer, type ReactNode } from 'react'
import type { CartItem, Product } from '../types'

type Action =
  | { type: 'ADD'; product: Product }
  | { type: 'REMOVE'; id: string }
  | { type: 'SET_QTY'; id: string; qty: number }
  | { type: 'CLEAR' }

interface CartState {
  items: CartItem[]
  isOpen: boolean
}

type CartContextValue = CartState & {
  add: (product: Product) => void
  remove: (id: string) => void
  setQty: (id: string, qty: number) => void
  clear: () => void
  toggleCart: () => void
  total: number
  count: number
}

const CartContext = createContext<CartContextValue | null>(null)

function reducer(state: CartState, action: Action): CartState {
  switch (action.type) {
    case 'ADD': {
      const existing = state.items.find(i => i.product.id === action.product.id)
      if (existing) {
        return {
          ...state,
          items: state.items.map(i =>
            i.product.id === action.product.id ? { ...i, quantity: i.quantity + 1 } : i,
          ),
        }
      }
      return { ...state, items: [...state.items, { product: action.product, quantity: 1 }] }
    }
    case 'REMOVE':
      return { ...state, items: state.items.filter(i => i.product.id !== action.id) }
    case 'SET_QTY':
      return {
        ...state,
        items: state.items.map(i =>
          i.product.id === action.id ? { ...i, quantity: Math.max(1, action.qty) } : i,
        ),
      }
    case 'CLEAR':
      return { ...state, items: [] }
    default:
      return state
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { items: [], isOpen: false })
  const [isOpen, setIsOpen] = useReducer((s: boolean) => !s, false)

  const total = state.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
  const count = state.items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        isOpen,
        add: p => dispatch({ type: 'ADD', product: p }),
        remove: id => dispatch({ type: 'REMOVE', id }),
        setQty: (id, qty) => dispatch({ type: 'SET_QTY', id, qty }),
        clear: () => dispatch({ type: 'CLEAR' }),
        toggleCart: setIsOpen,
        total,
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
