import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* Top */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 py-10 sm:py-12">
          <div className="col-span-2 sm:col-span-1">
            <span className="font-display font-bold text-xl" style={{ color: 'var(--text)' }}>Знания</span>
            <p className="text-sm mt-3 leading-relaxed max-w-xs" style={{ color: 'var(--muted)' }}>
              Книги, курсы и тренинги для тех, кто хочет расти — профессионально и лично.
            </p>
          </div>

          {[
            {
              title: 'Каталог',
              links: [
                { to: '/catalog?cat=book', label: 'Книги' },
                { to: '/catalog?cat=course', label: 'Курсы' },
                { to: '/catalog?cat=training', label: 'Тренинги' },
              ],
            },
            {
              title: 'Компания',
              links: [
                { to: '#', label: 'О нас' },
                { to: '#', label: 'Блог' },
                { to: '#', label: 'Контакты' },
              ],
            },
            {
              title: 'Поддержка',
              links: [
                { to: '#', label: 'Оплата и доставка' },
                { to: '#', label: 'Возврат' },
                { to: '#', label: 'FAQ' },
              ],
            },
          ].map(section => (
            <div key={section.title}>
              <p className="text-xs uppercase tracking-widest font-semibold mb-4" style={{ color: 'var(--muted)' }}>
                {section.title}
              </p>
              <ul className="space-y-2.5">
                {section.links.map(l => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      className="text-sm transition-opacity hover:opacity-50"
                      style={{ color: 'var(--text)' }}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 py-5 text-xs"
          style={{ borderTop: '1px solid var(--border)', color: 'var(--muted)' }}
        >
          <span>© 2025 Знания. Все права защищены.</span>
          <div className="flex gap-4">
            <a href="#" className="transition-opacity hover:opacity-50">Политика конфиденциальности</a>
            <a href="#" className="transition-opacity hover:opacity-50">Оферта</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
