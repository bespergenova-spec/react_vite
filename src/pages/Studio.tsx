import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Download } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import BookCover from '../components/BookCover'
import { products } from '../data/products'
import { coverToSource, fileToSource } from '../lib/studioImage'
import { usePhotos } from '../store/photosContext'
import type { CheckAnswer, StudioPhotos } from '../types/studio'

const PASSWORD_KEY = 'studio-password'

class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('X-Studio-Password', encodeURIComponent(sessionStorage.getItem(PASSWORD_KEY) ?? ''))
  const response = await fetch(`/api/studio/${path}`, { ...init, headers })
  const body = (await response.json().catch(() => null)) as (T & { error?: string }) | null
  if (!response.ok || !body) throw new ApiError(body?.error ?? 'Сервер не ответил. Попробуйте ещё раз.', response.status)
  return body
}

const jsonInit = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export default function Studio() {
  const [productId, setProductId] = useState(products[0].id)
  const [data, setData] = useState<StudioPhotos | null>(null)
  const [prompt, setPrompt] = useState('')
  const [translation, setTranslation] = useState('')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [locked, setLocked] = useState(false)
  const [password, setPassword] = useState('')
  const [checks, setChecks] = useState<Record<string, { answers?: CheckAnswer[]; error?: string }>>({})
  const [checking, setChecking] = useState('')
  const coverRef = useRef<HTMLDivElement>(null)
  const { setPhoto } = usePhotos()
  const product = products.find(p => p.id === productId)!

  const fail = useCallback((reason: unknown) => {
    if (reason instanceof ApiError && reason.status === 401) setLocked(true)
    setError(reason instanceof Error ? reason.message : 'Что-то пошло не так')
  }, [])

  const load = useCallback(
    async (id: string, isStale: () => boolean = () => false) => {
      try {
        const next = await api<StudioPhotos>(id)
        if (isStale()) return
        setData(next)
        setLocked(false)
        setError('')
      } catch (reason) {
        if (!isStale()) fail(reason)
      }
    },
    [fail],
  )

  useEffect(() => {
    let stale = false
    setData(null)
    setTranslation('')
    load(productId, () => stale)
    return () => {
      stale = true
    }
  }, [productId, load])

  /** Выполняет действие и не даёт запустить второе, пока оно идёт. */
  async function run(label: string, action: () => Promise<void>) {
    setBusy(label)
    setError('')
    try {
      await action()
    } catch (reason) {
      fail(reason)
    } finally {
      setBusy('')
    }
  }

  async function saveSource(source: Awaited<ReturnType<typeof fileToSource>>) {
    const next = await api<StudioPhotos>(`${productId}/source?width=${source.width}&height=${source.height}`, {
      method: 'PUT',
      body: source.blob,
    })
    setData(next)
  }

  function create(event: FormEvent) {
    event.preventDefault()
    run('Перевожу промпт…', async () => {
      setTranslation('')
      // Пока своё фото не загружено, исходное — это обложка товара.
      if (!data?.source) await saveSource(await coverToSource(coverRef.current!.querySelector('svg')!))
      const { promptEn } = await api<{ promptEn: string }>('translate', jsonInit('POST', { prompt }))
      setTranslation(promptEn)
      setBusy('Создаю фото…')
      setData(await api<StudioPhotos>(`${productId}/generate`, jsonInit('POST', { prompt, promptEn })))
    })
  }

  function upload(file: File | undefined) {
    if (file) run('Загружаю фото…', async () => saveSource(await fileToSource(file)))
  }

  function replace(version: string | null) {
    run('Заменяю фото на сайте…', async () => {
      const next = await api<StudioPhotos>(`${productId}/current`, jsonInit('PUT', { version }))
      setData(next)
      setPhoto(productId, next.versions.find(v => v.id === next.current)?.url ?? null)
    })
  }

  // Ошибка проверки видна под той же картинкой, а не вверху страницы.
  function check(version: string) {
    setChecking(version)
    run('Проверяю фото…', async () => {
      setChecks(old => ({ ...old, [version]: {} }))
      try {
        const result = await api<{ answers: CheckAnswer[] }>(`${productId}/check`, jsonInit('POST', { version }))
        setChecks(old => ({ ...old, [version]: result }))
      } catch (reason) {
        if (reason instanceof ApiError && reason.status === 401) throw reason
        setChecks(old => ({ ...old, [version]: { error: (reason as Error).message } }))
      } finally {
        setChecking('')
      }
    })
  }

  function unlock(event: FormEvent) {
    event.preventDefault()
    sessionStorage.setItem(PASSWORD_KEY, password)
    load(productId)
  }

  if (locked) {
    return (
      <main id="main" className="mx-auto max-w-sm px-4 py-24">
        <h1 className="font-heading mb-6 text-4xl font-semibold">Фотостудия</h1>
        <form onSubmit={unlock} className="flex flex-col gap-3">
          <Label htmlFor="studio-password">Пароль владельца</Label>
          <Input id="studio-password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
          <Button type="submit">Войти</Button>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </form>
      </main>
    )
  }

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="font-heading text-5xl font-semibold">Фотостудия</h1>
      <p className="mt-2 text-muted-foreground">Выберите товар, напишите, что изменить на фото, и нажмите «Создать». Выделить товар на фоне студия просит модель сама.</p>

      <form onSubmit={create} className="mt-8 flex max-w-2xl flex-col items-start gap-3">
        <Label htmlFor="studio-product">Товар</Label>
        <Select value={productId} onValueChange={setProductId} disabled={busy !== ''}>
          <SelectTrigger id="studio-product">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {products.map(p => (
              <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Label htmlFor="studio-prompt">Промпт по-русски</Label>
        <Textarea
          id="studio-prompt"
          value={prompt}
          maxLength={500}
          onChange={e => setPrompt(e.target.value)}
          placeholder="Например: положи книгу на деревянный стол рядом со свечой"
        />
        <Button type="submit" disabled={!data || busy !== '' || prompt.trim() === ''}>Создать</Button>

        <p role="status" className="text-sm text-muted-foreground">{busy}</p>
        {translation && (
          <p className="text-sm">
            <span className="text-muted-foreground">Перевод для модели: </span>
            <span lang="en">{translation}</span>
          </p>
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </form>

      <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,16rem)_1fr]">
        <section aria-labelledby="studio-source" className="flex flex-col gap-3">
          <h2 id="studio-source" className="font-heading text-2xl font-semibold">Исходное фото</h2>
          {data?.source ? (
            <img src={data.source.url} alt={`Исходное фото: ${product.title}`} className="w-full max-w-64 rounded-xl border" />
          ) : (
            <div ref={coverRef} className="max-w-64">
              <BookCover title={product.title} />
            </div>
          )}
          <Label htmlFor="studio-file">Загрузить своё фото</Label>
          <Input
            id="studio-file"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={!data || busy !== ''}
            onChange={e => {
              upload(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          {data?.current && (
            <Button variant="outline" size="sm" disabled={busy !== ''} onClick={() => replace(null)}>
              Вернуть обложку на сайт
            </Button>
          )}
        </section>

        <section aria-labelledby="studio-versions" className="flex flex-col gap-3">
          <h2 id="studio-versions" className="font-heading text-2xl font-semibold">Версии</h2>
          {!data?.versions.length && <p className="text-sm text-muted-foreground">Версий пока нет.</p>}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data?.versions.map((version, i) => (
              <li key={version.id}>
                <Card className="flex h-full flex-col gap-3 p-3">
                  <img src={version.url} alt={`Версия ${i + 1}: ${version.prompt}`} className="w-full rounded-lg" />
                  <div role="status">
                    {checking === version.id && <p className="text-sm text-muted-foreground">Проверяю фото…</p>}
                    {checks[version.id]?.error && <p className="text-sm text-destructive">{checks[version.id].error}</p>}
                    {checks[version.id]?.answers && (
                      <ul aria-label={`Проверка версии ${i + 1}`} className="flex flex-col gap-2 text-sm">
                        {checks[version.id].answers!.map((item, n) => (
                          <li key={n}>
                            <p className="text-muted-foreground">{item.question}</p>
                            <p>
                              <strong className={item.answer === 'нет' ? 'text-destructive' : undefined}>
                                {item.answer === 'да' ? 'Да' : 'Нет'}.
                              </strong>{' '}
                              {item.reason}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">Версия {i + 1}</p>
                    {data.current === version.id && <Badge>Сейчас на сайте</Badge>}
                  </div>
                  <p className="text-sm">{version.prompt}</p>
                  <p lang="en" className="text-xs text-muted-foreground">{version.promptEn}</p>
                  <div className="mt-auto flex flex-wrap gap-2">
                    <Button asChild variant="outline" size="sm">
                      <a href={version.url} download={`${productId}-v${i + 1}.${version.extension}`}>
                        <Download /> Скачать
                      </a>
                    </Button>
                    <Button variant="outline" size="sm" disabled={busy !== ''} onClick={() => check(version.id)}>
                      Проверить
                    </Button>
                    <Button size="sm" disabled={busy !== '' || data.current === version.id} onClick={() => replace(version.id)}>
                      Заменить на сайте
                    </Button>
                  </div>
                </Card>
              </li>
            )).reverse()}
          </ul>
        </section>
      </div>
    </main>
  )
}
