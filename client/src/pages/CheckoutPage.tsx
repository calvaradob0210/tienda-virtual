import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useCart } from '../cart.tsx'
import { OrderSummary } from '../components/OrderSummary.tsx'

export function CheckoutPage() {
  const { items, hasStock, sync, clear } = useCart()
  const [error, setError] = useState<string>()
  const [sending, setSending] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const customer = Object.fromEntries(new FormData(event.currentTarget))
    setSending(true)
    setError(undefined)

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...customer,
          items: items.map(({ productId, size, quantity, price }) => ({
            productId,
            size,
            quantity,
            price,
          })),
        }),
      })
      if (res.status === 201) {
        const order = await res.json()
        navigate('/pedido/confirmado', { replace: true, state: order })
        clear()
        return
      }
      if (res.status !== 400 && res.status !== 409) throw new Error()
      const body = await res.json()
      if (body.conflicts) sync(body.conflicts)
      setError(body.error)
    } catch {
      setError('No pudimos registrar el pedido. Inténtalo de nuevo.')
    }
    setSending(false)
  }

  if (items.length === 0) {
    return (
      <div className="panel message">
        <h1>No hay prendas en tu pedido</h1>
        <Link className="button" to="/">
          Ver catálogo
        </Link>
      </div>
    )
  }

  return (
    <>
      <h1>Datos del pedido</h1>
      <div className="with-summary">
        <form id="pedido" className="panel form" onSubmit={handleSubmit}>
          <label>
            Nombre completo
            <input name="name" autoComplete="name" maxLength={120} required />
          </label>
          <label>
            Correo
            <input name="email" type="email" autoComplete="email" maxLength={160} required />
          </label>
          <label>
            Celular
            <input
              name="phone"
              type="tel"
              autoComplete="tel-national"
              pattern="9[0-9]{8}"
              title="9 dígitos, empezando con 9"
              placeholder="9XXXXXXXX"
              required
            />
          </label>
          <label>
            Dirección
            <input name="address" autoComplete="street-address" maxLength={250} required />
          </label>
        </form>
        <OrderSummary>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button className="button" type="submit" form="pedido" disabled={sending || !hasStock}>
            {sending ? 'Registrando...' : 'Confirmar pedido'}
          </button>
          <Link to="/carrito">Revisar carrito</Link>
          <p className="muted">Tienda de práctica: no se realiza ningún cobro.</p>
        </OrderSummary>
      </div>
    </>
  )
}
