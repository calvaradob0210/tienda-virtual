import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type CartItem = {
  productId: number
  name: string
  price: number
  size: string
  stock: number
  quantity: number
}

type StockUpdate = Pick<CartItem, 'productId' | 'size' | 'price' | 'stock'>

type Cart = {
  items: CartItem[]
  count: number
  total: number
  hasStock: boolean
  add: (item: Omit<CartItem, 'quantity'>) => void
  setQuantity: (productId: number, size: string, quantity: number) => void
  remove: (productId: number, size: string) => void
  sync: (updates: StockUpdate[]) => void
  clear: () => void
}

const storageKey = 'carrito'
const CartContext = createContext<Cart | null>(null)

function loadItems(): CartItem[] {
  try {
    const items = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(items) ? items : []
  } catch {
    return []
  }
}

function isSame(item: CartItem, productId: number, size: string) {
  return item.productId === productId && item.size === size
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState(loadItems)

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(items))
  }, [items])

  function add(newItem: Omit<CartItem, 'quantity'>) {
    setItems((current) => {
      const existing = current.find((item) => isSame(item, newItem.productId, newItem.size))
      if (!existing) return [...current, { ...newItem, quantity: 1 }]
      const quantity = Math.min(existing.quantity + 1, newItem.stock)
      return current.map((item) => (item === existing ? { ...newItem, quantity } : item))
    })
  }

  function setQuantity(productId: number, size: string, quantity: number) {
    setItems((current) =>
      current.map((item) =>
        isSame(item, productId, size)
          ? { ...item, quantity: Math.max(1, Math.min(quantity, item.stock)) }
          : item,
      ),
    )
  }

  function remove(productId: number, size: string) {
    setItems((current) => current.filter((item) => !isSame(item, productId, size)))
  }

  function sync(updates: StockUpdate[]) {
    setItems((current) =>
      current.map((item) => {
        const update = updates.find(({ productId, size }) => isSame(item, productId, size))
        return update ? { ...item, price: update.price, stock: update.stock } : item
      }),
    )
  }

  function clear() {
    setItems([])
  }

  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const hasStock = items.every((item) => item.quantity <= item.stock)

  return (
    <CartContext
      value={{ items, count, total, hasStock, add, setQuantity, remove, sync, clear }}
    >
      {children}
    </CartContext>
  )
}

export function useCart() {
  const cart = useContext(CartContext)
  if (!cart) throw new Error('useCart debe usarse dentro de CartProvider')
  return cart
}
