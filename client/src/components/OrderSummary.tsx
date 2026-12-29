import type { ReactNode } from 'react'
import { useCart } from '../cart.tsx'
import { formatPrice } from '../format.ts'

export function OrderSummary({ children }: { children: ReactNode }) {
  const { count, total } = useCart()

  return (
    <aside className="panel summary">
      <h2>Resumen</h2>
      <p className="summary-row">
        <span>Prendas</span>
        <span>{count}</span>
      </p>
      <p className="summary-row summary-total">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </p>
      <p className="muted">Precios con IGV incluido.</p>
      {children}
    </aside>
  )
}
