import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

type Photos = Record<string, string>

const PhotosContext = createContext<{ photos: Photos; setPhoto: (id: string, url: string | null) => void }>({
  photos: {},
  setPhoto: () => {},
})

/** Фото товаров, заменённые в фотостудии. Пока их нет или сервер не ответил, видны обычные обложки. */
export function PhotosProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState<Photos>({})

  useEffect(() => {
    fetch('/api/photos')
      .then(response => (response.ok ? response.json() : null))
      .then((body: { photos?: Photos } | null) => {
        if (body?.photos) setPhotos(body.photos)
      })
      .catch(() => {})
  }, [])

  const setPhoto = useCallback((id: string, url: string | null) => {
    setPhotos(old => {
      const next = { ...old }
      if (url) next[id] = url
      else delete next[id]
      return next
    })
  }, [])

  return <PhotosContext.Provider value={{ photos, setPhoto }}>{children}</PhotosContext.Provider>
}

export function usePhotos() {
  return useContext(PhotosContext)
}
