import { cn } from '@/lib/utils'
import { book } from '../data/products'

const stars = [
  [38, 46, 1.6], [92, 28, 1], [150, 62, 1.3], [214, 34, 1.8], [262, 78, 1], [46, 120, 1],
  [252, 138, 1.4], [28, 214, 1.2], [272, 236, 1], [58, 300, 1], [236, 306, 1.5],
]

/** Делит название на строки, чтобы оно помещалось на обложке. */
function wrapTitle(title: string): string[] {
  return title.split(' ').reduce<string[]>((lines, word) => {
    const last = lines.at(-1)
    if (last && `${last} ${word}`.length <= 13) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
    return lines
  }, [])
}

/**
 * Временная обложка: пока художественной нет, рисуем свою в SVG.
 * Всегда ночная с золотом, независимо от темы сайта.
 */
export default function BookCover({ className, title = book.title }: { className?: string; title?: string }) {
  const lines = wrapTitle(title)
  return (
    <svg
      viewBox="0 0 300 450"
      role="img"
      aria-label={`Временная обложка: ${title}, ${book.author}`}
      className={cn('h-auto w-full rounded-xl shadow-2xl shadow-black/30', className)}
    >
      <rect width="300" height="450" fill="#1c1838" />

      <g fill="#f3e6c4">
        {stars.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} opacity="0.75" />
        ))}
      </g>

      <g fill="none" stroke="#d9b466">
        <rect x="26" y="18" width="256" height="414" rx="4" strokeWidth="1.5" />
        <rect x="32" y="24" width="244" height="402" rx="2" strokeWidth="0.6" opacity="0.6" />
        <circle cx="154" cy="168" r="66" strokeWidth="1.2" />
        <circle cx="154" cy="168" r="78" strokeWidth="0.6" strokeDasharray="2 7" />
      </g>

      <path
        fill="#d9b466"
        d="M154 112l8 41 39 15-39 15-8 41-8-41-39-15 39-15z"
      />

      <g textAnchor="middle" fill="#f3e6c4" className="font-heading">
        <text x="154" y="68" fontSize="22" fontWeight="500">{book.author}</text>
        {lines.map((line, i) => (
          <text
            key={i}
            x="154"
            y={(lines.length > 2 ? 291 : 297) + i * (lines.length > 2 ? 36 : 40)}
            fontSize={lines.length > 2 ? 32 : 38}
            fontWeight="600"
          >
            {line}
          </text>
        ))}
      </g>
      <text x="154" y="398" textAnchor="middle" fill="#d9b466" fontSize="11" letterSpacing="4">
        {book.genre.toUpperCase()}
      </text>
    </svg>
  )
}
