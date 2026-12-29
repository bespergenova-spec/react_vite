import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { newsDate, newsImage, useNews } from '../lib/news'
import type { NewsFeed } from '../types/news'

export default function News() {
  const { data, error } = useNews<NewsFeed>('/api/news')

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="font-heading text-5xl font-semibold">Новости</h1>
      <p className="mt-2 text-muted-foreground">
        Раз в день три новости из мира фэнтези. Их выбирают, пересказывают и иллюстрируют нейросети: в каждой новости виден весь путь.
      </p>
      {error && <p role="alert" className="mt-6 text-sm text-destructive">{error}</p>}
      {!data && !error && <p role="status" className="mt-6 text-sm text-muted-foreground">Загружаю…</p>}
      {data?.items.length === 0 && <p className="mt-6 text-sm text-muted-foreground">Выпусков пока нет.</p>}
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data?.items.map(item => (
          <li key={item.id}>
            <Card className="h-full overflow-hidden p-0">
              <Link to={`/news/${item.id}`} className="flex h-full flex-col gap-3 pb-4 hover:text-gold">
                <img src={newsImage(item.image)} alt="" loading="lazy" className="aspect-video w-full object-cover" />
                <h2 className="font-heading px-4 text-2xl font-semibold">{item.title}</h2>
                <p className="mt-auto px-4 text-sm text-muted-foreground">{newsDate(item.publishedAt)} · {item.source}</p>
              </Link>
            </Card>
          </li>
        ))}
      </ul>
    </main>
  )
}
