import { Link } from 'react-router-dom'
import { Separator } from '@/components/ui/separator'
import Logo from './Logo'

const sections = [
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
]

export default function Footer() {
  return (
    <footer className="mt-auto border-t bg-card">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-8 py-10 sm:py-12 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <p className="mb-2 flex items-center gap-2 text-xl font-extrabold">
              <Logo />
              Знания
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Книги, курсы и тренинги для тех, кто хочет расти — профессионально и лично.
            </p>
          </div>
          {sections.map(s => (
            <div key={s.title}>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{s.title}</h2>
              <ul className="flex flex-col gap-2">
                {s.links.map(l => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm hover:underline">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Separator />
        <div className="flex flex-wrap justify-between gap-2 py-5 text-xs text-muted-foreground">
          <span>© 2025 Знания. Все права защищены.</span>
          <div className="flex gap-4">
            <a href="#" className="hover:underline">Политика конфиденциальности</a>
            <a href="#" className="hover:underline">Оферта</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
