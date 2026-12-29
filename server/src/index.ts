import express from 'express'
import { connect, databaseName } from './db.ts'
import { ordersRouter } from './orders.ts'
import { productsRouter } from './products.ts'

const app = express()
const port = 3001
const pool = await connect(databaseName)

app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/products', productsRouter(pool))
app.use('/api/orders', ordersRouter(pool))

app.listen(port, () => {
  console.log(`API en http://localhost:${port}`)
})
