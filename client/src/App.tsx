import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import { Header } from './components/Header.tsx'
import { CartPage } from './pages/CartPage.tsx'
import { CatalogPage } from './pages/CatalogPage.tsx'
import { CheckoutPage } from './pages/CheckoutPage.tsx'
import { ConfirmationPage } from './pages/ConfirmationPage.tsx'
import { ProductPage } from './pages/ProductPage.tsx'

export function App() {
  const { pathname, search } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname, search])

  return (
    <>
      <Header />
      <main className="container">
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/productos/:id" element={<ProductPage />} />
          <Route path="/carrito" element={<CartPage />} />
          <Route path="/pedido" element={<CheckoutPage />} />
          <Route path="/pedido/confirmado" element={<ConfirmationPage />} />
          <Route path="*" element={<p>Página no encontrada.</p>} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="container">
          <strong>Tienda de ropa</strong>
          <span>Proyecto de práctica. No se realizan cobros ni envíos.</span>
        </div>
      </footer>
    </>
  )
}
