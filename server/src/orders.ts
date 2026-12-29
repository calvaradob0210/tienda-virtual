import { Router } from 'express'
import { sql } from './db.ts'

type OrderItem = {
  productId: number
  size: string
  quantity: number
  price: number
}

type Order = {
  name: string
  email: string
  phone: string
  address: string
  items: OrderItem[]
}

type Conflict = Omit<OrderItem, 'quantity'> & { stock: number }

const maxInt = 2147483647

function isPositiveInt(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) > 0 && Number(value) <= maxInt
}

function text(value: unknown, maxLength: number) {
  const result = typeof value === 'string' ? value.trim() : ''
  return result.length <= maxLength ? result : ''
}

function parseOrder(body: any): Order | string {
  const name = text(body?.name, 120)
  const email = text(body?.email, 160)
  const phone = text(body?.phone, 20)
  const address = text(body?.address, 250)

  if (!name) return 'Ingresa tu nombre.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Ingresa un correo válido.'
  if (!/^9\d{8}$/.test(phone)) return 'Ingresa un celular de 9 dígitos que empiece con 9.'
  if (!address) return 'Ingresa tu dirección.'
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 100) {
    return 'El carrito no es válido.'
  }

  const items: OrderItem[] = []
  const keys = new Set<string>()
  for (const item of body.items) {
    const size = text(item?.size, 5)
    const key = `${item?.productId}-${size}`
    if (
      !isPositiveInt(item?.productId) ||
      !isPositiveInt(item.quantity) ||
      typeof item.price !== 'number' ||
      !size ||
      keys.has(key)
    ) {
      return 'El carrito no es válido.'
    }
    keys.add(key)
    items.push({ productId: item.productId, size, quantity: item.quantity, price: item.price })
  }

  items.sort((a, b) => a.productId - b.productId || a.size.localeCompare(b.size))
  return { name, email, phone, address, items }
}

export function ordersRouter(pool: sql.ConnectionPool) {
  const router = Router()

  router.post('/', async (req, res) => {
    const order = parseOrder(req.body)
    if (typeof order === 'string') {
      res.status(400).json({ error: order })
      return
    }

    const transaction = pool.transaction()
    await transaction.begin()
    try {
      const conflicts: Conflict[] = []
      const lines: (OrderItem & { name: string })[] = []

      for (const item of order.items) {
        const { recordset } = await transaction
          .request()
          .input('productId', sql.Int, item.productId)
          .input('size', sql.NVarChar, item.size)
          .query<{ name: string; price: number; stock: number }>(`
            SELECT p.name, p.price, s.stock
            FROM product_sizes s WITH (UPDLOCK, ROWLOCK)
            JOIN products p ON p.id = s.product_id
            WHERE s.product_id = @productId AND s.size = @size
          `)
        const current = recordset[0]
        if (!current || current.stock < item.quantity || current.price !== item.price) {
          conflicts.push({
            productId: item.productId,
            size: item.size,
            price: current?.price ?? item.price,
            stock: current?.stock ?? 0,
          })
        } else {
          lines.push({ ...item, name: current.name })
        }
      }

      if (conflicts.length > 0) {
        await transaction.rollback()
        res.status(409).json({
          error: 'Cambió el precio o el stock de algunas prendas. Revisa tu carrito.',
          conflicts,
        })
        return
      }

      const total =
        lines.reduce((sum, line) => sum + Math.round(line.price * 100) * line.quantity, 0) / 100

      const inserted = await transaction
        .request()
        .input('name', sql.NVarChar, order.name)
        .input('email', sql.NVarChar, order.email)
        .input('phone', sql.NVarChar, order.phone)
        .input('address', sql.NVarChar, order.address)
        .input('total', sql.Decimal(10, 2), total)
        .query<{ id: number }>(`
          INSERT INTO orders (customer_name, email, phone, address, total)
          OUTPUT INSERTED.id
          VALUES (@name, @email, @phone, @address, @total)
        `)
      const id = inserted.recordset[0]!.id

      for (const line of lines) {
        await transaction
          .request()
          .input('orderId', sql.Int, id)
          .input('productId', sql.Int, line.productId)
          .input('size', sql.NVarChar, line.size)
          .input('name', sql.NVarChar, line.name)
          .input('price', sql.Decimal(10, 2), line.price)
          .input('quantity', sql.Int, line.quantity)
          .query(`
            INSERT INTO order_items (order_id, product_id, size, product_name, unit_price, quantity)
            VALUES (@orderId, @productId, @size, @name, @price, @quantity);

            UPDATE product_sizes SET stock = stock - @quantity
            WHERE product_id = @productId AND size = @size;
          `)
      }

      await transaction.commit()
      res.status(201).json({ id, total })
    } catch (error) {
      await transaction.rollback().catch(() => {})
      throw error
    }
  })

  return router
}
