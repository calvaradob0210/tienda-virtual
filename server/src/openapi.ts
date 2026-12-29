const json = (schema: string) => ({
  'application/json': { schema: { $ref: `#/components/schemas/${schema}` } },
})

const errorResponse = (description: string) => ({ description, content: json('Error') })

const id = { type: 'integer', minimum: 1, example: 1 }
const size = { type: 'string', enum: ['S', 'M', 'L', 'XL'], example: 'M' }
const price = { type: 'number', description: 'Soles, IGV incluido', example: 39.9 }
const stock = { type: 'integer', minimum: 0, example: 20 }

const productFields = {
  id,
  name: { type: 'string', example: 'Polo básico de algodón' },
  category: { type: 'string', example: 'Polos' },
  description: { type: 'string' },
  price,
}
const productRequired = Object.keys(productFields)

export const openapi = {
  openapi: '3.0.3',
  info: { title: 'API Tienda de ropa', version: '1.0.0' },
  servers: [{ url: '/api' }],
  tags: [{ name: 'Productos' }, { name: 'Pedidos' }, { name: 'Sistema' }],
  paths: {
    '/health': {
      get: {
        tags: ['Sistema'],
        summary: 'Estado de la API',
        responses: {
          200: {
            description: 'API disponible',
            content: {
              'application/json': {
                schema: { type: 'object', properties: { status: { type: 'string', example: 'ok' } } },
              },
            },
          },
          429: errorResponse('Demasiadas solicitudes'),
        },
      },
    },
    '/products': {
      get: {
        tags: ['Productos'],
        summary: 'Listar productos con su stock total',
        responses: {
          200: {
            description: 'Lista de productos',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Product' } },
              },
            },
          },
          429: errorResponse('Demasiadas solicitudes'),
        },
      },
    },
    '/products/{id}': {
      get: {
        tags: ['Productos'],
        summary: 'Ver un producto con su stock por talla',
        parameters: [{ name: 'id', in: 'path', required: true, schema: id }],
        responses: {
          200: { description: 'Producto', content: json('ProductDetail') },
          404: errorResponse('Producto no encontrado'),
          429: errorResponse('Demasiadas solicitudes'),
        },
      },
    },
    '/orders': {
      post: {
        tags: ['Pedidos'],
        summary: 'Registrar un pedido y descontar el stock',
        description: 'Guarda un pedido real en la base de datos. Máximo 20 intentos cada 10 minutos.',
        requestBody: { required: true, content: json('NewOrder') },
        responses: {
          201: { description: 'Pedido registrado', content: json('Order') },
          400: errorResponse('Datos no válidos'),
          409: { description: 'Cambió el precio o el stock', content: json('OrderConflict') },
          413: errorResponse('Solicitud demasiado grande'),
          429: errorResponse('Demasiados intentos'),
        },
      },
    },
  },
  components: {
    schemas: {
      Product: {
        type: 'object',
        required: [...productRequired, 'stock'],
        properties: { ...productFields, stock },
      },
      ProductDetail: {
        type: 'object',
        required: [...productRequired, 'sizes'],
        properties: {
          ...productFields,
          sizes: {
            type: 'array',
            items: { type: 'object', required: ['size', 'stock'], properties: { size, stock } },
          },
        },
      },
      NewOrder: {
        type: 'object',
        required: ['name', 'email', 'phone', 'address', 'items'],
        properties: {
          name: { type: 'string', maxLength: 120, example: 'Ana Pérez' },
          email: { type: 'string', format: 'email', maxLength: 160, example: 'ana@example.com' },
          phone: { type: 'string', pattern: '^9\\d{8}$', example: '987654321' },
          address: { type: 'string', maxLength: 250, example: 'Av. Ejemplo 123, Lima' },
          items: {
            type: 'array',
            minItems: 1,
            maxItems: 100,
            items: {
              type: 'object',
              required: ['productId', 'size', 'quantity', 'price'],
              properties: {
                productId: id,
                size,
                quantity: { type: 'integer', minimum: 1, example: 1 },
                price: { ...price, description: 'Precio que vio el cliente' },
              },
            },
          },
        },
      },
      Order: {
        type: 'object',
        required: ['id', 'total'],
        properties: { id, total: price },
      },
      OrderConflict: {
        type: 'object',
        required: ['error', 'conflicts'],
        properties: {
          error: { type: 'string' },
          conflicts: {
            type: 'array',
            items: {
              type: 'object',
              required: ['productId', 'size', 'price', 'stock'],
              properties: { productId: id, size, price, stock },
            },
          },
        },
      },
      Error: {
        type: 'object',
        required: ['error'],
        properties: { error: { type: 'string' } },
      },
    },
  },
}
