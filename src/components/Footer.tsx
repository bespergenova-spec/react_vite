import { Link } from 'react-router-dom'
import { SHOP_NAME, book } from '../data/products'
import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="mt-auto border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="font-heading flex items-center gap-2 text-2xl font-semibold">
          <Logo />
          {SHOP_NAME}
        </p>
        <p className="text-sm text-muted-foreground">
          {book.genre} в процессе написания. {book.salesNote}.
        </p>
        <p className="text-xs text-muted-foreground">
          © 2026 {SHOP_NAME} · <Link to="/studio" className="underline hover:text-gold">Фотостудия</Link>
        </p>
      </div>
    </footer>
  )
}
