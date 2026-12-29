import { Link } from 'react-router'
import { useCart } from '../cart.tsx'
import { OrderSummary } from '../components/OrderSummary.tsx'
import { ProductImage } from '../components/ProductImage.tsx'
import { formatPrice } from '../format.ts'

function stockMessage(quantity: number, stock: number) {
  if (stock === 0) return 'Agotado, quítalo para continuar'
  if (quantity > stock) return `Solo quedan ${stock}`
  if (quantity === stock) return 'Máximo disponible'
}

export function CartPage() {
  const { items, hasStock, setQuantity, remove } = useCart()

  if (items.length === 0) {
    return (
      <div className="panel message">
        <h1>Tu carrito está vacío</h1>
        <p>Agrega prendas del catálogo para hacer tu pedido.</p>
        <Link className="button" to="/">
          Ver catálogo
        </Link>
      </div>
    )
  }

  return (
    <>
      <h1>Carrito</h1>
      <div className="with-summary">
        <ul className="panel cart">
          {items.map(({ productId, name, price, size, stock, quantity }) => (
            <li key={`${productId}-${size}`}>
              <ProductImage id={productId} name={name} />
              <div className="cart-info">
                <Link to={`/productos/${productId}`}>{name}</Link>
                <span className="muted">
                  Talla {size} · {formatPrice(price)}
                </span>
                <div className="quantity">
                  <button
                    type="button"
                    aria-label={`Quitar una unidad de ${name}, talla ${size}`}
                    disabled={quantity <= 1}
                    onClick={() => setQuantity(productId, size, quantity - 1)}
                  >
                    −
                  </button>
                  <span aria-live="polite">{quantity}</span>
                  <button
                    type="button"
                    aria-label={`Agregar una unidad de ${name}, talla ${size}`}
                    disabled={quantity >= stock}
                    onClick={() => setQuantity(productId, size, quantity + 1)}
                  >
                    +
                  </button>
                </div>
                <span className={quantity > stock ? 'stock-alert' : 'muted'}>
                  {stockMessage(quantity, stock)}
                </span>
              </div>
              <div className="cart-end">
                <span className="price">{formatPrice(price * quantity)}</span>
                <button
                  type="button"
                  className="link"
                  aria-label={`Quitar ${name}, talla ${size}`}
                  onClick={() => remove(productId, size)}
                >
                  Quitar
                </button>
              </div>
            </li>
          ))}
        </ul>
        <OrderSummary>
          {hasStock ? (
            <Link className="button" to="/pedido">
              Continuar con el pedido
            </Link>
          ) : (
            <p className="stock-alert">Ajusta las prendas sin stock para continuar.</p>
          )}
        </OrderSummary>
      </div>
    </>
  )
}
