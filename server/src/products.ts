import { Router } from 'express'
import { sql } from './db.ts'

type Product = {
  id: number
  name: string
  category: string
  description: string
  price: number
}

type ProductSize = {
  size: string
  stock: number
}

export function productsRouter(pool: sql.ConnectionPool) {
  const router = Router()

  router.get('/', async (_req, res) => {
    const { recordset } = await pool.query<Product & { stock: number }>(`
      SELECT p.id, p.name, p.category, p.description, p.price, SUM(s.stock) AS stock
      FROM products p
      JOIN product_sizes s ON s.product_id = p.id
      GROUP BY p.id, p.name, p.category, p.description, p.price
      ORDER BY p.id
    `)
    res.json(recordset)
  })

  router.get('/:id', async (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
      res.status(404).json({ error: 'Producto no encontrado' })
      return
    }

    const products = await pool
      .request()
      .input('id', sql.Int, id)
      .query<Product>('SELECT id, name, category, description, price FROM products WHERE id = @id')
    const product = products.recordset[0]
    if (!product) {
      res.status(404).json({ error: 'Producto no encontrado' })
      return
    }

    const productSizes = await pool
      .request()
      .input('id', sql.Int, id)
      .query<ProductSize>('SELECT size, stock FROM product_sizes WHERE product_id = @id ORDER BY position')
    res.json({ ...product, sizes: productSizes.recordset })
  })

  return router
}
