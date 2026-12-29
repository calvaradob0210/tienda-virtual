export type Product = {
  id: number
  name: string
  category: string
  description: string
  price: number
  stock: number
}

export type ProductSize = {
  size: string
  stock: number
}

export type ProductDetail = Omit<Product, 'stock'> & {
  sizes: ProductSize[]
}
