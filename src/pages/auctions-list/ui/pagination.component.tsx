import type { AuctionListMeta } from '@/shared/api/contracts'
import { cn } from '@/shared/lib/cn'
import styles from './pagination.module.css'

interface PaginationProps {
  meta: AuctionListMeta
  onPageChange: (page: number) => void
}

function pageWindow(current: number, last: number): Array<number | '…'> {
  if (last <= 7) {
    return Array.from({ length: last }, (_, index) => index + 1)
  }
  const pages = new Set<number>([1, last, current - 1, current, current + 1])
  const sorted = [...pages].filter((page) => page >= 1 && page <= last).sort((a, b) => a - b)
  const result: Array<number | '…'> = []
  let previous = 0
  for (const page of sorted) {
    if (page - previous > 1) result.push('…')
    result.push(page)
    previous = page
  }
  return result
}

export function Pagination({ meta, onPageChange }: PaginationProps) {
  if (meta.last_page <= 1) return null

  return (
    <nav className={styles.pagination} aria-label="Пагинация">
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        disabled={meta.current_page <= 1}
        onClick={() => onPageChange(meta.current_page - 1)}
      >
        Назад
      </button>
      {pageWindow(meta.current_page, meta.last_page).map((page, index) =>
        page === '…' ? (
          <span key={`gap-${index}`} className={styles.gap}>
            …
          </span>
        ) : (
          <button
            key={page}
            type="button"
            className={cn(
              'btn btn-sm',
              page === meta.current_page ? 'btn-primary' : 'btn-secondary',
            )}
            onClick={() => onPageChange(page)}
          >
            {page}
          </button>
        ),
      )}
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        disabled={meta.current_page >= meta.last_page}
        onClick={() => onPageChange(meta.current_page + 1)}
      >
        Вперёд
      </button>
    </nav>
  )
}
