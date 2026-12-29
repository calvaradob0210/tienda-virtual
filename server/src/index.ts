import express from 'express'
import helmet from 'helmet'
import swaggerUi from 'swagger-ui-express'
import { connect, databaseName } from './db.ts'
import { openapi } from './openapi.ts'
import { ordersRouter } from './orders.ts'
import { productsRouter } from './products.ts'
import { apiLimiter, errorHandler, notFound, orderLimiter } from './security.ts'

const app = express()
const port = Number(process.env.PORT ?? 3001)
const pool = await connect(databaseName)

app.use(helmet())
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi))
app.use('/api', apiLimiter)
app.use('/api/orders', orderLimiter)
app.use(express.json({ limit: '20kb' }))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/products', productsRouter(pool))
app.use('/api/orders', ordersRouter(pool))

app.use(notFound)
app.use(errorHandler)

app.listen(port, 'localhost', () => {
  console.log(`API en http://localhost:${port}`)
  console.log(`Swagger en http://localhost:${port}/api/docs`)
})
