type SeedProduct = {
  name: string
  category: string
  description: string
  price: number
  stock: [s: number, m: number, l: number, xl: number]
}

export const sizes = ['S', 'M', 'L', 'XL']

export const seedProducts: SeedProduct[] = [
  { name: 'Polo básico de algodón', category: 'Polos', description: 'Polo de algodón pima, cuello redondo y corte regular.', price: 39.9, stock: [12, 20, 18, 8] },
  { name: 'Polo oversize', category: 'Polos', description: 'Polo de corte amplio y hombros caídos, en algodón grueso.', price: 59.9, stock: [10, 15, 12, 6] },
  { name: 'Polo piqué con cuello', category: 'Polos', description: 'Polo de tela piqué con cuello y dos botones.', price: 79.9, stock: [6, 10, 10, 4] },
  { name: 'Camisa Oxford', category: 'Camisas', description: 'Camisa de manga larga en tela Oxford, ideal para oficina.', price: 119.9, stock: [5, 9, 8, 3] },
  { name: 'Camisa de lino', category: 'Camisas', description: 'Camisa fresca de lino, perfecta para el verano.', price: 139.9, stock: [4, 7, 6, 0] },
  { name: 'Blusa manga larga', category: 'Camisas', description: 'Blusa ligera de caída suave con puños abotonados.', price: 89.9, stock: [8, 10, 5, 2] },
  { name: 'Jean slim', category: 'Pantalones', description: 'Jean de corte slim en denim con un toque de elasticidad.', price: 149.9, stock: [7, 12, 10, 5] },
  { name: 'Pantalón cargo', category: 'Pantalones', description: 'Pantalón cargo con bolsillos laterales y pretina ajustable.', price: 129.9, stock: [5, 8, 8, 4] },
  { name: 'Jogger de algodón', category: 'Pantalones', description: 'Jogger cómodo con pretina elástica y puños en el tobillo.', price: 99.9, stock: [9, 14, 11, 6] },
  { name: 'Polera con capucha', category: 'Abrigo', description: 'Polera afranelada con capucha y bolsillo canguro.', price: 129.9, stock: [6, 11, 9, 5] },
  { name: 'Casaca denim', category: 'Abrigo', description: 'Casaca de denim clásica con botones metálicos.', price: 199.9, stock: [3, 5, 4, 2] },
  { name: 'Chompa de alpaca', category: 'Abrigo', description: 'Chompa tejida en mezcla de alpaca, suave y abrigadora.', price: 249.9, stock: [2, 4, 3, 1] },
]
