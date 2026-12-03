import { ProductShowcase } from "@/components/product-showcase"
import { products } from "@/lib/products"

export default function HomePage() {
  return (
    <main className="page">
      <ProductShowcase products={products} />
    </main>
  )
}
