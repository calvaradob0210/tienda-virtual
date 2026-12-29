import { connect, databaseName, sql } from './db.ts'
import { seedProducts, sizes } from './seed.ts'

const master = await connect('master')
await master.query(`IF DB_ID('${databaseName}') IS NULL CREATE DATABASE ${databaseName}`)
await master.close()

const pool = await connect(databaseName)

await pool.query(`
  IF OBJECT_ID('products') IS NULL
  CREATE TABLE products (
    id INT IDENTITY PRIMARY KEY,
    name NVARCHAR(120) NOT NULL,
    category NVARCHAR(60) NOT NULL,
    description NVARCHAR(500) NOT NULL,
    price DECIMAL(10, 2) NOT NULL CHECK (price > 0)
  );

  IF OBJECT_ID('product_sizes') IS NULL
  CREATE TABLE product_sizes (
    product_id INT NOT NULL REFERENCES products(id),
    size NVARCHAR(5) NOT NULL,
    position INT NOT NULL,
    stock INT NOT NULL CHECK (stock >= 0),
    PRIMARY KEY (product_id, size)
  );

  IF OBJECT_ID('orders') IS NULL
  CREATE TABLE orders (
    id INT IDENTITY PRIMARY KEY,
    customer_name NVARCHAR(120) NOT NULL,
    email NVARCHAR(160) NOT NULL,
    phone NVARCHAR(20) NOT NULL,
    address NVARCHAR(250) NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
  );

  IF OBJECT_ID('order_items') IS NULL
  CREATE TABLE order_items (
    order_id INT NOT NULL REFERENCES orders(id),
    product_id INT NOT NULL,
    size NVARCHAR(5) NOT NULL,
    product_name NVARCHAR(120) NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    PRIMARY KEY (order_id, product_id, size),
    FOREIGN KEY (product_id, size) REFERENCES product_sizes(product_id, size)
  );
`)

const { recordset } = await pool.query<{ total: number }>('SELECT COUNT(*) AS total FROM products')

if (recordset[0]?.total === 0) {
  const transaction = pool.transaction()
  await transaction.begin()
  try {
    for (const product of seedProducts) {
      const inserted = await transaction
        .request()
        .input('name', sql.NVarChar, product.name)
        .input('category', sql.NVarChar, product.category)
        .input('description', sql.NVarChar, product.description)
        .input('price', sql.Decimal(10, 2), product.price)
        .query<{ id: number }>(`
          INSERT INTO products (name, category, description, price)
          OUTPUT INSERTED.id
          VALUES (@name, @category, @description, @price)
        `)

      for (const [position, size] of sizes.entries()) {
        await transaction
          .request()
          .input('productId', sql.Int, inserted.recordset[0]!.id)
          .input('size', sql.NVarChar, size)
          .input('position', sql.Int, position)
          .input('stock', sql.Int, product.stock[position])
          .query(`
            INSERT INTO product_sizes (product_id, size, position, stock)
            VALUES (@productId, @size, @position, @stock)
          `)
      }
    }
    await transaction.commit()
    console.log(`${seedProducts.length} productos creados`)
  } catch (error) {
    await transaction.rollback()
    throw error
  }
}

await pool.close()
console.log(`Base ${databaseName} lista`)
