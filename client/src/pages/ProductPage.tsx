import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useCart } from '../cart.tsx'
import { ProductImage } from '../components/ProductImage.tsx'
import { formatPrice } from '../format.ts'
import type { ProductDetail } from '../types.ts'
import { useFetch } from '../useFetch.ts'

export function ProductPage() {
  const { id } = useParams()
  const { data: product, error } = useFetch<ProductDetail>(`/api/products/${id}`)
  const [selectedSize, setSelectedSize] = useState<string>()
  const { items, add } = useCart()

  if (error) {
    return (
      <div className="panel message">
        <p role="alert">{error}</p>
        <Link className="button" to="/">
          Ver catálogo
        </Link>
      </div>
    )
  }
  if (!product) return <p>Cargando...</p>

  const selected = product.sizes.find(({ size }) => size === selectedSize)
  const inCart =
    items.find((item) => item.productId === product.id && item.size === selectedSize)?.quantity ?? 0

  function addToCart() {
    if (!product || !selected) return
    const { id: productId, name, price } = product
    add({ productId, name, price, size: selected.size, stock: selected.stock })
  }

  return (
    <>
      <nav className="breadcrumb" aria-label="Ruta">
        <Link to="/">Inicio</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/?categoria=${product.category}`}>{product.category}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>
      <article className="panel product">
        <ProductImage id={product.id} name={product.name} />
        <div>
          <span className="card-category">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="price">{formatPrice(product.price)}</p>
          <p className="muted">Precio con IGV incluido</p>
          <fieldset className="sizes">
            <legend>Talla{selected && `: ${selected.size}`}</legend>
            {product.sizes.map(({ size, stock }) => (
              <label key={size}>
                <input
                  type="radio"
                  name="size"
                  value={size}
                  checked={size === selectedSize}
                  disabled={stock === 0}
                  onChange={() => setSelectedSize(size)}
                />
                <span>{size}</span>
              </label>
            ))}
          </fieldset>
          <p className="muted" aria-live="polite">
            {selected ? `Stock disponible: ${selected.stock}` : 'Elige una talla'}
            {inCart > 0 && ` · En tu carrito: ${inCart}`}
          </p>
          <div className="actions">
            <button
              type="button"
              className="button"
              disabled={!selected || inCart >= selected.stock}
              onClick={addToCart}
            >
              Agregar al carrito
            </button>
            {inCart > 0 && (
              <Link className="button outline" to="/carrito">
                Ver carrito
              </Link>
            )}
          </div>
          <h2>Descripción</h2>
          <p>{product.description}</p>
        </div>
      </article>
    </>
  )
}
