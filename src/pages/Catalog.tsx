import ProductCard from '../components/ProductCard'
import { book, products } from '../data/products'

export default function Catalog() {
  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 border-b pb-6">
        <h1 className="font-heading text-5xl font-semibold">Книги</h1>
        <p className="mt-2 text-muted-foreground">
          {book.salesNote}. Пока в лавке одна электронная книга, следующие появятся здесь же.
        </p>
      </div>
      <ul className="grid max-w-2xl gap-5">
        {products.map(p => <ProductCard key={p.id} product={p} />)}
      </ul>
    </main>
  )
}
