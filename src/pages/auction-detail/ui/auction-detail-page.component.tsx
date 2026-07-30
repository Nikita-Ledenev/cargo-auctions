import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi, Link, Outlet } from '@tanstack/react-router'
import { formatDateTime } from '@/shared/lib/format'
import { Badge } from '@/shared/ui'
import {
  AUCTION_STATUS_LABELS,
  AUCTION_STATUS_TONES,
  AUCTION_TYPE_LABELS,
  auctionDetailQuery,
  toAuctionDetailVm,
  TRADING_STATUS_LABELS,
  TRADING_STATUS_TONES,
} from '@/entities/auction'
import styles from './auction-detail-page.module.css'

const routeApi = getRouteApi('/auctions/$auctionUuid')

export function AuctionDetailPage() {
  const { auctionUuid } = routeApi.useParams()
  const { data } = useSuspenseQuery(auctionDetailQuery(auctionUuid))
  const detail = toAuctionDetailVm(data)

  return (
    <div className={styles.page}>
      <div className={styles.breadcrumbs}>
        <Link to="/auctions">← К списку аукционов</Link>
      </div>

      <header className={`card ${styles.header}`}>
        <div className={styles.headerMain}>
          <h1 className={styles.title}>Заявка № {detail.cargoNum}</h1>
          <div className={styles.badges}>
            <Badge tone="accent">{AUCTION_TYPE_LABELS[detail.aucType]}</Badge>
            <Badge tone={AUCTION_STATUS_TONES[detail.status]}>
              {AUCTION_STATUS_LABELS[detail.status]}
            </Badge>
            {detail.userStatus !== 'NotParticipating' && (
              <Badge tone={TRADING_STATUS_TONES[detail.userStatus]}>
                {TRADING_STATUS_LABELS[detail.userStatus]}
              </Badge>
            )}
          </div>
        </div>
        <p className={styles.meta}>
          Торги: {formatDateTime(detail.trading.startTime)} — {formatDateTime(detail.trading.stopTime)}
        </p>
      </header>

      <nav className={styles.tabs}>
        <Link
          to="/auctions/$auctionUuid"
          params={{ auctionUuid }}
          activeOptions={{ exact: true }}
          className={styles.tab}
          activeProps={{ className: `${styles.tab} ${styles.tabActive}` }}
        >
          Обзор
        </Link>
        <Link
          to="/auctions/$auctionUuid/bets"
          params={{ auctionUuid }}
          className={styles.tab}
          activeProps={{ className: `${styles.tab} ${styles.tabActive}` }}
        >
          Ставки
        </Link>
        <Link
          to="/auctions/$auctionUuid/bet"
          params={{ auctionUuid }}
          className={styles.tab}
          activeProps={{ className: `${styles.tab} ${styles.tabActive}` }}
        >
          Моя ставка
        </Link>
      </nav>

      <Outlet />
    </div>
  )
}

export function AuctionDetailSkeleton() {
  return (
    <div className={styles.page}>
      <div className="skeleton" style={{ width: 160, height: 16 }} />
      <div className="skeleton" style={{ width: '100%', height: 90 }} />
      <div className="skeleton" style={{ width: 280, height: 32 }} />
      <div className="skeleton" style={{ width: '100%', height: 320 }} />
    </div>
  )
}
