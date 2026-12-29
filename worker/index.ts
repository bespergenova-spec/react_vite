import { MAX_QUESTION, runConsultant, type AiBinding } from './consultant.ts'
import { readMemory } from './history.ts'
import type { NewsDesk } from './news/desk.ts'
import { handleNews } from './news/routes.ts'
import { handlePhotos, handleStudio } from './studio.ts'

export { NewsDesk } from './news/desk.ts'

// Вместе с вопросом приходят до 10 прошлых сообщений.
const MAX_CHAT_BODY_CHARS = 48_000

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

async function handleConsultant(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'Метод не поддерживается' }, 405)

  const text = await request.text()
  if (text.length > MAX_CHAT_BODY_CHARS) return json({ error: 'Слишком большой запрос' }, 413)

  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return json({ error: 'Запрос должен быть JSON' }, 400)
  }

  const question = (body as { question?: unknown } | null)?.question
  if (typeof question !== 'string' || question.trim() === '') {
    return json({ error: 'Введите вопрос' }, 400)
  }
  if (question.length > MAX_QUESTION) {
    return json({ error: `Вопрос не должен быть длиннее ${MAX_QUESTION} символов` }, 400)
  }

  const memory = readMemory((body as { history?: unknown }).history)

  try {
    return json(await runConsultant(env.AI as unknown as AiBinding, question.trim(), memory))
  } catch (error) {
    console.error('consultant failed', error)
    return json({ error: 'Консультант временно недоступен. Попробуйте позже.' }, 502)
  }
}

const newsDesk = (ctx: ExecutionContext): DurableObjectStub<NewsDesk> => ctx.exports.NewsDesk.getByName('main')

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/consultant') return handleConsultant(request, env)
    if (pathname === '/api/photos' || pathname.startsWith('/api/photos/')) return handlePhotos(request, env)
    if (pathname === '/api/news' || pathname.startsWith('/api/news/')) return handleNews(request, newsDesk(ctx))
    if (pathname.startsWith('/api/studio/')) return handleStudio(request, env, newsDesk(ctx))
    return json({ error: 'Не найдено' }, 404)
  },
  // Раз в день по расписанию из cloudflare.config.ts.
  async scheduled(_controller, _env, ctx) {
    await newsDesk(ctx).start('cron')
  },
} satisfies ExportedHandler<Env>
