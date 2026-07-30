import type { BetItem } from '@/shared/api/contracts'

export interface BetRowVm {
  id: number
  createdAt: string
  carrierName: string
  carrierInn: string
  contactName: string
  priceWithVat: number
  priceNoVat: number
  place: number | null
  isWin: boolean
  isCanceled: boolean
  cancelReason: string | null
  isCounter: boolean
  isMine: boolean
}

export function toBetRowVm(bet: BetItem, currentSubscriberId: number): BetRowVm {
  return {
    id: bet.id,
    createdAt: bet.created_at,
    carrierName: bet.organization_name || bet.contact_name,
    carrierInn: bet.organization_inn,
    contactName: bet.contact_name,
    priceWithVat: bet.price_with_vat,
    priceNoVat: bet.price_no_vat,
    place: bet.place,
    isWin: bet.is_win,
    isCanceled: bet.is_rejected,
    cancelReason: bet.is_rejected && bet.cancel_reason ? bet.cancel_reason : null,
    isCounter: bet.is_counter,
    isMine: bet.subscriber_id === currentSubscriberId,
  }
}

export function countParticipants(bets: BetItem[]): number {
  return new Set(bets.map((bet) => bet.subscriber_id)).size
}
