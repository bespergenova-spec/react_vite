import { askConsultant, MAX_QUESTION_LENGTH, ModelError } from './consultant'

interface Env {
  AI: Ai
}

const MAX_BODY_BYTES = 8 * 1024

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

async function handleConsultant(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Метод не поддерживается' }, { status: 405, headers: { Allow: 'POST' } })
  }

  const text = await request.text()
  if (text.length > MAX_BODY_BYTES) return json({ error: 'Слишком большой запрос' }, 413)

  let question: unknown
  try {
    question = (JSON.parse(text) as { question?: unknown } | null)?.question
  } catch {
    return json({ error: 'Тело запроса должно быть JSON' }, 400)
  }
  if (typeof question !== 'string' || question.trim() === '') {
    return json({ error: 'Введите вопрос' }, 400)
  }
  question = question.trim()
  if ((question as string).length > MAX_QUESTION_LENGTH) {
    return json({ error: `Вопрос длиннее ${MAX_QUESTION_LENGTH} символов` }, 400)
  }

  try {
    return json(await askConsultant(env.AI, question as string))
  } catch (e) {
    if (e instanceof ModelError) console.error('Workers AI error:', e.message)
    else console.error(e)
    return json({ error: 'Консультант сейчас недоступен. Попробуйте позже.' }, 502)
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/consultant') return handleConsultant(request, env)
    return json({ error: 'Не найдено' }, 404)
  },
} satisfies ExportedHandler<Env>
