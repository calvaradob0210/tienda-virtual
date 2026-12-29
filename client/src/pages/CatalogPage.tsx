import { Link, useSearchParams } from 'react-router'
import { ProductImage } from '../components/ProductImage.tsx'
import { formatPrice } from '../format.ts'
import type { Product } from '../types.ts'
import { useFetch } from '../useFetch.ts'

function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

export function CatalogPage() {
  const { data: products, error } = useFetch<Product[]>('/api/products')
  const [params] = useSearchParams()
  const category = params.get('categoria')
  const search = params.get('buscar')

  const visible = products?.filter(
    (product) =>
      (!category || product.category === category) &&
      (!search || normalize(`${product.name} ${product.category}`).includes(normalize(search))),
  )

  return (
    <>
      {!category && !search && (
        <section className="hero">
          <div>
            <h1>Prendas para todos los días</h1>
            <p>Polos, camisas, pantalones y abrigo en tallas de la S a la XL.</p>
            <Link className="button light" to="/?categoria=Abrigo">
              Ver abrigo
            </Link>
          </div>
          <div className="hero-images" aria-hidden="true">
            <img src="/products/4.svg" alt="" />
            <img src="/products/10.svg" alt="" />
            <img src="/products/7.svg" alt="" />
          </div>
        </section>
      )}
      <div className="section-title">
        <h2>{search ? `Resultados para “${search}”` : (category ?? 'Todos los productos')}</h2>
        {visible && (
          <span className="muted">
            {visible.length} {visible.length === 1 ? 'producto' : 'productos'}
          </span>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      {!products && !error && <p>Cargando...</p>}
      {visible?.length === 0 && (
        <p>
          No encontramos productos. <Link to="/">Ver todo el catálogo</Link>
        </p>
      )}
      <ul className="catalog">
        {visible?.map((product) => (
          <li key={product.id}>
            <Link className="card" to={`/productos/${product.id}`}>
              <ProductImage id={product.id} name={product.name} />
              <div className="card-body">
                <span className="card-category">{product.category}</span>
                <h3>{product.name}</h3>
                <span className="price">{formatPrice(product.price)}</span>
                {product.stock === 0 && <span className="stock-alert">Agotado</span>}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
