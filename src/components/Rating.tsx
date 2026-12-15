import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Rating({ value, className }: { value: number; className?: string }) {
  return (
    <span role="img" className={cn('inline-flex items-center gap-0.5', className)} aria-label={`Рейтинг ${value} из 5`}>
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          className={cn(
            'size-3.5',
            i <= Math.round(value) ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/40',
          )}
        />
      ))}
    </span>
  )
}
