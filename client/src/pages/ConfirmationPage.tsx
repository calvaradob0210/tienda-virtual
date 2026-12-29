import { Link, Navigate, useLocation } from 'react-router'
import { formatPrice } from '../format.ts'

export function ConfirmationPage() {
  const order = useLocation().state as { id: number; total: number } | null

  if (!order) return <Navigate to="/" replace />

  return (
    <div className="panel message">
      <svg className="check" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="22" />
        <path d="M14 25 L21 32 L35 17" />
      </svg>
      <h1>¡Pedido registrado!</h1>
      <p>
        Tu número de pedido es <strong>{order.id}</strong>
      </p>
      <p>
        Total: <strong>{formatPrice(order.total)}</strong>
      </p>
      <Link className="button" to="/">
        Seguir comprando
      </Link>
    </div>
  )
}
