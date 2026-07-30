import type { AuctionStatus, AuctionType, BidMeasurementType, TradingStatus } from '@/shared/api/contracts'
import type { BadgeTone } from '@/shared/ui'

export const AUCTION_TYPE_LABELS: Record<AuctionType, string> = {
  Request: 'Заявочный',
  Up: 'На повышение',
  Down: 'На понижение',
  FixPrice: 'Фиксированная цена',
  Unknown: 'Неизвестный тип',
}

export const AUCTION_STATUS_LABELS: Record<AuctionStatus, string> = {
  Planning: 'Планирование',
  Auction: 'Торги идут',
  DeterminateWinner: 'Определение победителя',
  WaitDeal: 'Ожидание сделки',
  InProgress: 'В работе',
  Finished: 'Завершён',
  Stopped: 'Остановлен',
  Canceled: 'Отменён',
  Unknown: 'Неизвестный статус',
}

export const AUCTION_STATUS_TONES: Record<AuctionStatus, BadgeTone> = {
  Planning: 'neutral',
  Auction: 'success',
  DeterminateWinner: 'warning',
  WaitDeal: 'warning',
  InProgress: 'accent',
  Finished: 'neutral',
  Stopped: 'danger',
  Canceled: 'danger',
  Unknown: 'neutral',
}

export const TRADING_STATUS_LABELS: Record<TradingStatus, string> = {
  NotParticipating: 'Не участвуете',
  Leading: 'Лидируете',
  Losing: 'Ставка перебита',
  OnPending: 'На рассмотрении',
  Confirmed: 'Подтверждён',
  ChoosingWinner: 'Выбор победителя',
  Winner: 'Победитель',
  Accepted: 'Принят',
  Unknown: 'Статус неизвестен',
}

export const TRADING_STATUS_TONES: Record<TradingStatus, BadgeTone> = {
  NotParticipating: 'neutral',
  Leading: 'success',
  Losing: 'danger',
  OnPending: 'warning',
  Confirmed: 'accent',
  ChoosingWinner: 'warning',
  Winner: 'success',
  Accepted: 'accent',
  Unknown: 'neutral',
}

export const BID_MEASUREMENT_LABELS: Record<BidMeasurementType, string> = {
  PerRoute: 'за рейс',
  PerKm: 'за км',
  Unknown: '',
}
