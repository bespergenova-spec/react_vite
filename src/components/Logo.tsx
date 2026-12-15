import { cn } from '@/lib/utils'

export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn('size-7', className)} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-primary" />
      <g className="fill-primary-foreground">
        <path d="M31 26C26 22 18 22 12 24V48C18 46 26 46 31 50Z" />
        <path d="M33 26C38 22 46 22 52 24V48C46 46 38 46 33 50Z" />
        <path d="M32 6L34.2 11.8L40 14L34.2 16.2L32 22L29.8 16.2L24 14L29.8 11.8Z" />
      </g>
    </svg>
  )
}
