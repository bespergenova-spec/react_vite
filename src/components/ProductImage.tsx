import { cn } from '@/lib/utils'
import { book } from '../data/products'
import { usePhotos } from '../store/photosContext'
import BookCover from './BookCover'

/** Фото товара из фотостудии, а если его не заменяли — обложка. */
export default function ProductImage({ id, title, className }: { id: string; title?: string; className?: string }) {
  const url = usePhotos().photos[id]
  if (!url) return <BookCover title={title} className={className} />

  return (
    <img
      src={url}
      alt={`Фото товара: ${title ?? book.title}`}
      className={cn('aspect-[2/3] h-auto w-full rounded-xl object-cover shadow-2xl shadow-black/30', className)}
    />
  )
}
