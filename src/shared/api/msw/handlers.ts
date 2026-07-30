import { delay, http, HttpResponse } from 'msw'
import { CURRENT_USER } from '@/shared/config/session'
import {
  AUCTION_STATUS_CODES,
  type AuctionListItem,
  type AuctionListRequest,
  type BetItem,
  type ValidationError,
} from '../contracts'
import { db, type AuctionRecord } from './db'
import { recalculatePlaces } from './seed'

const PROBLEM_HEADERS = { 'Content-Type': 'application/problem+json' }
const VAT_RATE = 1.2
const EPSILON = 0.01

function noVat(price: number): number {
  return Math.round((price / VAT_RATE) * 100) / 100
}

function toLocalIso(timestamp: number): string {
  const date = new Date(timestamp)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function notFound(message: string) {
  return HttpResponse.json(
    { code: 'resource_not_found', title: 'Не найдено', message, trace_id: null },
    { status: 404, headers: PROBLEM_HEADERS },
  )
}

function validationFailed(errors: ValidationError[]) {
  return HttpResponse.json(
    {
      code: 'validation_failed',
      title: 'Ошибка валидации',
      message: 'Запрос содержит некорректные поля.',
      trace_id: null,
      errors,
    },
    { status: 422, headers: PROBLEM_HEADERS },
  )
}

function matchesFilters(item: AuctionListItem, filters: AuctionListRequest): boolean {
  if (filters.cargo_num && !item.main.cargo_num.includes(filters.cargo_num.trim())) return false
  if (filters.status?.length && !filters.status.includes(item.trading.status_mobile)) return false
  if (filters.statuses?.length && !filters.statuses.includes(AUCTION_STATUS_CODES[item.trading.status])) {
    return false
  }
  if (filters.auc_type?.length && !(filters.auc_type as string[]).includes(item.main.auc_type)) {
    return false
  }
  if (filters.load_city && item.route.load.city !== filters.load_city) return false
  if (filters.unload_city && item.route.unload.city !== filters.unload_city) return false

  const loadDate = new Date(item.route.load.date).getTime()
  if (filters.load_date_from && loadDate < new Date(filters.load_date_from).getTime()) return false
  if (filters.load_date_to && loadDate > new Date(filters.load_date_to).getTime()) return false

  if (filters.is_available && !item.trading.is_available) return false
  if (filters.is_bidder && !item.trading.is_bidder) return false

  const currentPrice = item.trading.price?.current ?? null
  if (filters.current_price_from !== undefined) {
    if (currentPrice === null || currentPrice < filters.current_price_from) return false
  }
  if (filters.current_price_to !== undefined) {
    if (currentPrice === null || currentPrice > filters.current_price_to) return false
  }

  return true
}

export function validateBetPrice(record: AuctionRecord, price: unknown): ValidationError[] {
  const trading = record.show.trading

  if (!trading.can_set_bet) {
    return [{ field: 'price', message: 'Ставка в этом аукционе недоступна', code: 'bet_not_allowed' }]
  }
  if (typeof price !== 'number' || Number.isNaN(price)) {
    return [{ field: 'price', message: 'Укажите цену ставки', code: 'required' }]
  }
  if (price <= 0) {
    return [{ field: 'price', message: 'Цена должна быть больше 0', code: 'gt_value' }]
  }

  const { min, max, step, available, current } = trading.price
  const aucType = record.show.main.auc_type

  if (min !== null && price < min - EPSILON) {
    return [{ field: 'price', message: `Значение должно быть не меньше ${min}.`, code: 'min_value' }]
  }
  if (max !== null && price > max + EPSILON) {
    return [{ field: 'price', message: `Значение должно быть не больше ${max}.`, code: 'max_value' }]
  }

  if (aucType === 'FixPrice' && available !== null && Math.abs(price - available) > EPSILON) {
    return [
      {
        field: 'price',
        message: `В аукционе с фиксированной ценой ставка должна быть равна ${available}.`,
        code: 'fix_price_mismatch',
      },
    ]
  }

  if ((aucType === 'Down' || aucType === 'Up') && step !== null && current !== null) {
    const better = aucType === 'Down' ? current - price : price - current
    if (better < step - EPSILON) {
      const boundary = aucType === 'Down' ? current - step : current + step
      const direction = aucType === 'Down' ? 'не выше' : 'не ниже'
      return [
        { field: 'price', message: `Следующая ставка должна быть ${direction} ${boundary}.`, code: 'step_value' },
      ]
    }
    if (Math.abs(Math.round(better / step) * step - better) > EPSILON) {
      return [{ field: 'price', message: `Шаг ставки — ${step}.`, code: 'step_mismatch' }]
    }
  }

  return []
}

export function applyBet(record: AuctionRecord, price: number): void {
  const { list, show, bets } = record
  const now = Date.now()

  db.nextBetId += 1
  const bet: BetItem = {
    id: db.nextBetId,
    created_at: toLocalIso(now),
    auction_id: show.main.id,
    subscriber_id: CURRENT_USER.subscriberId,
    contact_name: CURRENT_USER.contactName,
    contact_phone: CURRENT_USER.contactPhone,
    price_with_vat: price,
    price_no_vat: noVat(price),
    organization_id: CURRENT_USER.organizationId,
    organization_inn: CURRENT_USER.organizationInn,
    organization_name: CURRENT_USER.organizationName,
    transporter_comment: null,
    is_rejected: false,
    is_counter: false,
    place: null,
    is_win: false,
    run_number: 0,
    cancel_reason: '',
    price_info: {
      price_with_vat: price,
      price_no_vat: noVat(price),
      payment_type: show.payment.form,
      vat_rate: '20',
    },
  }

  bets.unshift(bet)
  recalculatePlaces(bets, show.main.auc_type, show.trading.hide_places)

  const distance = show.cargo.distance
  const pricePerKm = distance ? Math.round((noVat(price) / distance) * 100) / 100 : 0
  const step = show.trading.price.step
  const aucType = show.main.auc_type
  const available =
    aucType === 'FixPrice' || step === null ? price : aucType === 'Up' ? price + step : price - step

  show.trading.price.current = price
  show.trading.price.current_no_vat = noVat(price)
  show.trading.price.available = available
  show.trading.price.available_no_vat = noVat(available)
  show.trading.price.price_per_km = pricePerKm
  show.trading.your = { bet: true, last_bet: price, last_bet_with_vat: price, win: false }
  show.trading.status_mobile = 'Leading'
  show.trading.is_bidder = true
  show.trading.is_last_bet_with_vat = true

  list.main.price_per_km = pricePerKm
  list.trading.price = {
    start: show.trading.price.start ?? price,
    current: price,
    current_no_vat: noVat(price),
  }
  list.trading.your = { bet: true, last_bet: price }
  list.trading.status_mobile = 'Leading'
  list.trading.is_bidder = true
  list.trading.is_last_bet_with_vat = true
}

export const handlers = [
  http.post('/auctions/list', async ({ request }) => {
    await delay(400)
    const body = (await request.json().catch(() => null)) as AuctionListRequest | null
    const filters = body ?? {}

    const page = Math.max(1, filters.page ?? 1)
    const perPage = Math.min(100, Math.max(1, filters.per_page ?? 10))

    const filtered = db
      .all()
      .map((record) => record.list)
      .filter((item) => matchesFilters(item, filters))
      .sort((a, b) => {
        const left = new Date(a.main.created_at).getTime()
        const right = new Date(b.main.created_at).getTime()
        return filters.is_oldest ? left - right : right - left
      })

    const total = filtered.length
    const lastPage = Math.max(1, Math.ceil(total / perPage))
    const start = (page - 1) * perPage
    const pageItems = filtered.slice(start, start + perPage)

    return HttpResponse.json({
      data: pageItems,
      meta: {
        current_page: page,
        from: total === 0 ? 0 : start + 1,
        last_page: lastPage,
        per_page: perPage,
        to: total === 0 ? 0 : start + pageItems.length,
        total,
      },
    })
  }),

  http.get('/auctions/:auctionUuid', async ({ params }) => {
    await delay(400)
    const record = db.find(String(params.auctionUuid))
    if (!record) return notFound('Аукцион не найден')
    return HttpResponse.json(record.show)
  }),

  http.get('/auctions/:auctionUuid/bets', async ({ params, request }) => {
    await delay(400)
    const record = db.find(String(params.auctionUuid))
    if (!record) return notFound('Аукцион не найден')

    const url = new URL(request.url)
    const includeRejected = url.searchParams.get('all') === 'true'

    let bets = includeRejected ? record.bets : record.bets.filter((bet) => !bet.is_rejected)
    if (record.show.trading.hide_bets_history) {
      bets = bets.filter((bet) => bet.subscriber_id === CURRENT_USER.subscriberId)
    }

    return HttpResponse.json({ bets })
  }),

  http.post('/auctions/:auctionUuid/bets', async ({ params, request }) => {
    await delay(500)
    const record = db.find(String(params.auctionUuid))
    if (!record) return notFound('Аукцион не найден')

    const body = (await request.json().catch(() => null)) as { price?: unknown } | null
    const errors = validateBetPrice(record, body?.price)
    if (errors.length > 0) return validationFailed(errors)

    applyBet(record, body?.price as number)
    return HttpResponse.json({ result: 'ok' })
  }),
]
