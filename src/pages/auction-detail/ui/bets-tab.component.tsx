import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { CURRENT_USER } from '@/shared/config/session'
import { cn } from '@/shared/lib/cn'
import { formatDateTime, formatMoney, plural } from '@/shared/lib/format'
import { Badge, EmptyState, ErrorState } from '@/shared/ui'
import { auctionDetailQuery, toAuctionDetailVm } from '@/entities/auction'
import { auctionBetsQuery, countParticipants, toBetRowVm } from '@/entities/bet'
import styles from './bets-tab.module.css'

const routeApi = getRouteApi('/auctions/$auctionUuid')

export function BetsTab() {
  const { auctionUuid } = routeApi.useParams()
  const { data: show } = useSuspenseQuery(auctionDetailQuery(auctionUuid))
  const detail = toAuctionDetailVm(show)

  const betsQuery = useQuery({
    ...auctionBetsQuery(auctionUuid),
    enabled: !detail.flags.hideBetsHistory,
  })

  if (detail.flags.hideBetsHistory) {
    return (
      <EmptyState
        title="История ставок скрыта"
        description="Организатор аукциона ограничил просмотр ставок других участников."
      />
    )
  }

  if (betsQuery.isPending) {
    return (
      <div className={styles.skeletons}>
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="skeleton" style={{ width: '100%', height: 52 }} />
        ))}
      </div>
    )
  }

  if (betsQuery.isError) {
    return (
      <ErrorState
        title="Не удалось загрузить ставки"
        description={betsQuery.error instanceof Error ? betsQuery.error.message : undefined}
        action={
          <button type="button" className="btn btn-primary" onClick={() => betsQuery.refetch()}>
            Повторить
          </button>
        }
      />
    )
  }

  const bets = betsQuery.data.bets
  if (bets.length === 0) {
    return (
      <EmptyState
        title="Ставок пока нет"
        description="Будьте первым: сделайте ставку, чтобы участвовать в торгах."
      />
    )
  }

  const participants = countParticipants(bets)
  const rows = bets.map((bet) => toBetRowVm(bet, CURRENT_USER.subscriberId))

  return (
    <div className={styles.wrapper}>
      <p className={styles.summary}>
        {bets.length} {plural(bets.length, 'ставка', 'ставки', 'ставок')} ·{' '}
        {participants} {plural(participants, 'участник', 'участника', 'участников')}
      </p>

      <div className={`card ${styles.tableWrapper}`}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Место</th>
              <th>Перевозчик</th>
              <th className={styles.priceColumn}>Цена с НДС</th>
              <th className={styles.priceColumn}>Цена без НДС</th>
              <th>Время</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className={cn(row.isMine && styles.mineRow, row.isCanceled && styles.canceledRow)}>
                <td className={styles.placeCell}>{row.place ?? '—'}</td>
                <td>
                  <span className={styles.carrier}>{row.carrierName}</span>
                  <span className={styles.carrierMeta}>ИНН {row.carrierInn || '—'}</span>
                  {row.cancelReason && (
                    <span className={styles.cancelReason}>{row.cancelReason}</span>
                  )}
                </td>
                <td className={styles.priceColumn}>{formatMoney(row.priceWithVat)}</td>
                <td className={styles.priceColumn}>{formatMoney(row.priceNoVat)}</td>
                <td className={styles.dateCell}>{formatDateTime(row.createdAt)}</td>
                <td>
                  <div className={styles.badgesCell}>
                    {row.isMine && <Badge tone="accent">Моя</Badge>}
                    {row.isWin && <Badge tone="success">Победитель</Badge>}
                    {row.isCanceled && <Badge tone="danger">Отменена</Badge>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
