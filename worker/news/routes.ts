// Открытая часть новостей: список, одна новость с графом пути и картинки.
import type { NewsDesk } from './desk.ts'
import { imageType } from '../image.ts'

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

/**
 * /api/news            GET  список, запуски и что делается сейчас
 * /api/news/:id        GET  новость с её путём
 * /api/news/image/:id  GET  картинка
 */
export async function handleNews(request: Request, desk: DurableObjectStub<NewsDesk>): Promise<Response> {
  if (request.method !== 'GET') return json({ error: 'Метод не поддерживается' }, 405)
  const [, , , first, second] = new URL(request.url).pathname.split('/')
  if (!first) return json(await desk.feed())

  if (first === 'image') {
    const image = await desk.image(second ?? '')
    if (!image) return json({ error: 'Не найдено' }, 404)
    return new Response(image, {
      headers: {
        'Content-Type': imageType(new Uint8Array(image)) ?? 'image/jpeg',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  }

  const item = await desk.item(first)
  return item ? json(item) : json({ error: 'Такой новости нет' }, 404)
}
