import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import { CartProvider } from './store/cartContext'
import { ThemeProvider } from './store/themeContext'
import Home from './pages/Home'
import Catalog from './pages/Catalog'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Studio from './pages/Studio'
import News from './pages/News'
import NewsStory from './pages/NewsStory'
import { PhotosProvider } from './store/photosContext'

/** При переходе открывает страницу с начала или с нужного раздела (#path). */
function ScrollManager() {
  const { pathname, hash, key } = useLocation()

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash, key])

  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <PhotosProvider>
        <CartProvider>
          <ScrollManager />
          <div className="flex min-h-screen flex-col">
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
            >
              Перейти к содержимому
            </a>
            <Header />
            <CartDrawer />
            <div className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/catalog" element={<Catalog />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/studio" element={<Studio />} />
                <Route path="/news" element={<News />} />
                <Route path="/news/:id" element={<NewsStory />} />
              </Routes>
            </div>
            <Footer />
          </div>
        </CartProvider>
        </PhotosProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
