type Props = {
  id: number
  name: string
}

export function ProductImage({ id, name }: Props) {
  return (
    <img
      className="product-image"
      src={`/products/${id}.svg`}
      alt={name}
      width="300"
      height="360"
    />
  )
}
