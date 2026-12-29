import { useEffect, useState } from 'react'

export const newsImage = (id: string) => `/api/news/image/${id}`

export const newsDate = (value: string) =>
  new Date(value).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })

/** Читает открытый API новостей; every — как часто перечитывать, в миллисекундах. */
export function useNews<T>(path: string, every = 0) {
  const [state, setState] = useState<{ path: string; data?: T; error?: string }>({ path })

  useEffect(() => {
    let stale = false
    const load = async () => {
      try {
        const response = await fetch(path)
        const body = (await response.json()) as T & { error?: string }
        if (!response.ok) throw new Error(body.error)
        if (!stale) setState({ path, data: body })
      } catch (reason) {
        if (!stale) setState(old => ({ ...old, path, error: (reason as Error).message || 'Сервер не ответил' }))
      }
    }
    load()
    const timer = every ? setInterval(load, every) : undefined
    return () => {
      stale = true
      clearInterval(timer)
    }
  }, [path, every])

  return state.path === path ? state : { path }
}
