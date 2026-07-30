import { Link } from '@tanstack/react-router'
import { formatDate, formatMoney, formatNumber } from '@/shared/lib/format'
import { Badge } from '@/shared/ui'
import type { AuctionCardVm } from '../model/mappers'
import {
  AUCTION_STATUS_LABELS,
  AUCTION_STATUS_TONES,
  AUCTION_TYPE_LABELS,
  TRADING_STATUS_LABELS,
  TRADING_STATUS_TONES,
} from '../model/dictionaries'
import styles from './auction-card.module.css'

interface AuctionCardProps {
  auction: AuctionCardVm
}

function CardAction({ auction }: { auction: AuctionCardVm }) {
  switch (auction.action) {
    case 'place':
      return (
        <Link
          to="/auctions/$auctionUuid/bet"
          params={{ auctionUuid: auction.uuid }}
          className="btn btn-primary"
        >
          Сделать ставку
        </Link>
      )
    case 'change':
      return (
        <Link
          to="/auctions/$auctionUuid/bet"
          params={{ auctionUuid: auction.uuid }}
          className="btn btn-primary"
        >
          Изменить ставку
        </Link>
      )
    case 'viewBets':
      return (
        <Link
          to="/auctions/$auctionUuid/bets"
          params={{ auctionUuid: auction.uuid }}
          className="btn btn-secondary"
        >
          Смотреть ставки
        </Link>
      )
    case 'unavailable':
      return (
        <button type="button" className="btn btn-secondary" disabled>
          Ставки недоступны
        </button>
      )
  }
}

export function AuctionCard({ auction }: AuctionCardProps) {
  return (
    <article className={`card ${styles.card}`}>
      <header className={styles.header}>
        <Link
          to="/auctions/$auctionUuid"
          params={{ auctionUuid: auction.uuid }}
          className={styles.number}
        >
          № {auction.cargoNum}
        </Link>
        <div className={styles.badges}>
          <Badge tone="accent">{AUCTION_TYPE_LABELS[auction.aucType]}</Badge>
          <Badge tone={AUCTION_STATUS_TONES[auction.status]}>
            {AUCTION_STATUS_LABELS[auction.status]}
          </Badge>
          {auction.userStatus !== 'NotParticipating' && (
            <Badge tone={TRADING_STATUS_TONES[auction.userStatus]}>
              {TRADING_STATUS_LABELS[auction.userStatus]}
            </Badge>
          )}
        </div>
      </header>

      <div className={styles.route}>
        <div className={styles.routePoint}>
          <span className={styles.routeLabel}>Погрузка</span>
          <span className={styles.routeCity}>{auction.loadCity}</span>
          <span className={styles.routeDate}>{formatDate(auction.loadDate)}</span>
        </div>
        <span className={styles.routeArrow} aria-hidden>
          →
        </span>
        <div className={styles.routePoint}>
          <span className={styles.routeLabel}>Выгрузка</span>
          <span className={styles.routeCity}>{auction.unloadCity}</span>
          <span className={styles.routeDate}>{formatDate(auction.unloadDate)}</span>
        </div>
      </div>

      <p className={styles.cargo}>
        {auction.cargoName} · {formatNumber(auction.weight, 'т')} ·{' '}
        {formatNumber(auction.volume, 'м³')} · {auction.bodyType}
      </p>
      {auction.organizerName && (
        <p className={styles.organizer}>Организатор: {auction.organizerName}</p>
      )}

      <footer className={styles.footer}>
        <div className={styles.priceBlock}>
          {auction.currentPrice !== null ? (
            <>
              <span className={styles.price}>{formatMoney(auction.currentPrice)}</span>
              <span className={styles.priceMeta}>
                {formatMoney(auction.currentPriceNoVat)} без НДС
                {auction.pricePerKm !== null && ` · ${formatMoney(auction.pricePerKm)}/км`}
              </span>
            </>
          ) : (
            <span className={styles.noPrice}>Цена не указана</span>
          )}
          {auction.hasMyBet ? (
            <span className={styles.myBet}>Моя ставка: {formatMoney(auction.myLastBet)}</span>
          ) : (
            <span className={styles.noMyBet}>Ставки нет</span>
          )}
        </div>
        <CardAction auction={auction} />
      </footer>
    </article>
  )
}
