import type { SubmitEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { useCart } from '../cart.tsx'
import { categories } from '../categories.ts'

export function Header() {
  const { count } = useCart()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const search = params.get('buscar') ?? ''
  const category = params.get('categoria')

  function handleSearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('buscar')).trim()
    navigate(value ? `/?buscar=${encodeURIComponent(value)}` : '/')
  }

  return (
    <header className="header">
      <div className="header-main container">
        <Link className="brand" to="/">
          tienda<span>de</span>ropa
        </Link>
        <form className="search" role="search" key={search} onSubmit={handleSearch}>
          <input
            type="search"
            name="buscar"
            aria-label="Buscar productos"
            placeholder="Buscar polos, camisas, jeans..."
            defaultValue={search}
          />
          <button type="submit" aria-label="Buscar">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M16 16 L21 21" />
            </svg>
          </button>
        </form>
        <Link className="cart-link" to="/carrito" aria-label={`Carrito, ${count} prendas`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 8 H19 L20 21 H4 Z" />
            <path d="M8.5 10 V7 A3.5 3.5 0 0 1 15.5 7 V10" />
          </svg>
          <span>Carrito</span>
          {count > 0 && <strong className="badge">{count}</strong>}
        </Link>
      </div>
      <nav className="categories" aria-label="Categorías">
        <div className="container">
          <Link to="/" aria-current={pathname === '/' && !category && !search ? 'page' : undefined}>
            Todo
          </Link>
          {categories.map((name) => (
            <Link
              key={name}
              to={`/?categoria=${name}`}
              aria-current={pathname === '/' && category === name ? 'page' : undefined}
            >
              {name}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  )
}
