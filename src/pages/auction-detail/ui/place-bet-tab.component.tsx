import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { formatMoney } from '@/shared/lib/format'
import { EmptyState } from '@/shared/ui'
import { auctionDetailQuery, toAuctionDetailVm } from '@/entities/auction'
import { PlaceBetForm } from '@/features/place-bet'
import styles from './place-bet-tab.module.css'

const routeApi = getRouteApi('/auctions/$auctionUuid')

export function PlaceBetTab() {
  const { auctionUuid } = routeApi.useParams()
  const navigate = useNavigate()
  const { data: show } = useSuspenseQuery(auctionDetailQuery(auctionUuid))
  const detail = toAuctionDetailVm(show)

  if (!detail.flags.canSetBet) {
    return (
      <EmptyState
        title="Ставка недоступна"
        description="В этом аукционе сейчас нельзя сделать ставку: торги не идут либо у вас нет допуска."
      />
    )
  }

  return (
    <div className={`card ${styles.card}`}>
      <h2 className={styles.title}>
        {detail.my.hasBet ? 'Изменить ставку' : 'Сделать ставку'}
      </h2>
      {detail.trading.currentPrice !== null && (
        <p className={styles.current}>
          Текущая цена: <b>{formatMoney(detail.trading.currentPrice)}</b>
        </p>
      )}
      <PlaceBetForm
        auctionUuid={auctionUuid}
        aucType={detail.aucType}
        constraints={detail.betConstraints}
        myLastBet={detail.my.lastBet}
        onSuccess={() => {
          void navigate({ to: '/auctions/$auctionUuid/bets', params: { auctionUuid } })
        }}
      />
    </div>
  )
}
