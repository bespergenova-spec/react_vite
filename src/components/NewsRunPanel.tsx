import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { newsDate, useNews } from '../lib/news'
import type { NewsFeed } from '../types/news'

/** Кнопка выпуска новостей в студии и журнал запусков. */
export default function NewsRunPanel({ start }: { start: () => Promise<unknown> }) {
  const { data } = useNews<NewsFeed>('/api/news', 5000)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  async function run() {
    setSending(true)
    setMessage('')
    try {
      await start()
      setMessage('Выпуск запущен. Вкладку можно закрыть.')
    } catch (reason) {
      setMessage((reason as Error).message)
    } finally {
      setSending(false)
    }
  }

  return (
    <section aria-labelledby="studio-news" className="mt-12 flex flex-col items-start gap-3 border-t pt-8">
      <h2 id="studio-news" className="font-heading text-2xl font-semibold">Выпуск новостей</h2>
      <p className="max-w-2xl text-sm text-muted-foreground">
        Три новости за запуск и до 5 000 из дневных 10 000 нейронов. Сам по себе выпуск выходит раз в день в 09:00 по Астане.
      </p>
      <Button onClick={run} disabled={sending || !data || data.status !== ''}>Запустить сейчас</Button>
      <p role="status" className="text-sm">{data?.status || message}</p>
      {!!data?.runs.length && (
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-lg text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2 pr-3">Дата и запуск</th>
                <th className="py-2 pr-3">Найдено</th>
                <th className="py-2 pr-3">Выбраны и счёт голосов</th>
                <th className="py-2">Нейронов</th>
              </tr>
            </thead>
            <tbody>
              {data.runs.map(record => (
                <tr key={record.id} className="border-b align-top">
                  <td className="py-2 pr-3">{newsDate(record.startedAt)}, {record.trigger === 'cron' ? 'сам' : 'кнопка'}</td>
                  <td className="py-2 pr-3">{record.found}</td>
                  <td className="py-2 pr-3">
                    <ol className="list-decimal pl-4">
                      {record.chosen.map((c, i) => (
                        <li key={i}>
                          {c.title}: новость {c.votes} из 3{c.imageVotes && `, картинка ${c.imageVotes}`}
                          {!c.newsId && record.finishedAt && ' (не вышла)'}
                        </li>
                      ))}
                    </ol>
                    {record.notes.map((note, i) => <p key={i} className="text-destructive">{note}</p>)}
                  </td>
                  <td className="py-2">{record.neurons}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
