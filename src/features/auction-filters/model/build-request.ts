import { AUCTION_STATUS_CODES, type AuctionListRequest } from '@/shared/api/contracts'
import type { AuctionsSearch } from './search-schema'

export const LIST_PER_PAGE = 10

const TIMEZONE_OFFSET = '+03:00'

export function toDayStart(date: string): string {
  return `${date}T00:00:00${TIMEZONE_OFFSET}`
}

export function toDayEnd(date: string): string {
  return `${date}T23:59:59${TIMEZONE_OFFSET}`
}

export function buildAuctionListRequest(search: AuctionsSearch): AuctionListRequest {
  const request: AuctionListRequest = {
    page: search.page ?? 1,
    per_page: LIST_PER_PAGE,
  }

  if (search.cargo_num) request.cargo_num = search.cargo_num
  if (search.status?.length) request.status = search.status
  if (search.statuses?.length) {
    request.statuses = search.statuses.map((status) => AUCTION_STATUS_CODES[status])
  }
  if (search.auc_type?.length) request.auc_type = search.auc_type
  if (search.load_city) request.load_city = search.load_city
  if (search.unload_city) request.unload_city = search.unload_city
  if (search.load_date_from) request.load_date_from = toDayStart(search.load_date_from)
  if (search.load_date_to) request.load_date_to = toDayEnd(search.load_date_to)
  if (search.is_available) request.is_available = true
  if (search.is_bidder) request.is_bidder = true
  if (search.price_from !== undefined) request.current_price_from = search.price_from
  if (search.price_to !== undefined) request.current_price_to = search.price_to

  return request
}
