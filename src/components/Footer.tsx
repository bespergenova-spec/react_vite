import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">📚</span>
            <span className="font-bold text-white text-lg">Знания</span>
          </div>
          <p className="text-sm leading-relaxed">
            Интернет-магазин книг, онлайн-курсов и тренингов для профессионального роста.
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Каталог</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/catalog?cat=book" className="hover:text-white transition-colors">Книги</Link></li>
            <li><Link to="/catalog?cat=course" className="hover:text-white transition-colors">Курсы</Link></li>
            <li><Link to="/catalog?cat=training" className="hover:text-white transition-colors">Тренинги</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Компания</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-white transition-colors">О нас</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Блог</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Контакты</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Поддержка</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-white transition-colors">Доставка и оплата</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Возврат</a></li>
            <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs">
        © 2025 Знания. Все права защищены.
      </div>
    </footer>
  )
}
