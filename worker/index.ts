import { MAX_QUESTION, runConsultant, type AiBinding } from './consultant.ts'

const MAX_BODY_CHARS = 4000

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

async function handleConsultant(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'Метод не поддерживается' }, 405)

  const text = await request.text()
  if (text.length > MAX_BODY_CHARS) return json({ error: 'Слишком большой запрос' }, 413)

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

  try {
    return json(await runConsultant(env.AI as unknown as AiBinding, question.trim()))
  } catch (error) {
    console.error('consultant failed', error)
    return json({ error: 'Консультант временно недоступен. Попробуйте позже.' }, 502)
  }
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/consultant') return handleConsultant(request, env)
    return json({ error: 'Не найдено' }, 404)
  },
} satisfies ExportedHandler<Env>
