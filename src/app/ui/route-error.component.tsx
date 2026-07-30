import { Link } from '@tanstack/react-router'
import { ApiError } from '@/shared/api/http'
import { ErrorState } from '@/shared/ui'

export function RouteError({ error }: { error: Error }) {
  const isNotFound = error instanceof ApiError && error.status === 404

  return (
    <ErrorState
      title={isNotFound ? 'Аукцион не найден' : 'Не удалось загрузить данные'}
      description={isNotFound ? 'Возможно, аукцион был удалён или ссылка неверна.' : error.message}
      action={
        <Link to="/auctions" className="btn btn-primary">
          К списку аукционов
        </Link>
      }
    />
  )
}
