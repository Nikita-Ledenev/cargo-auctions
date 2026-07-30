import { describe, expect, it } from 'vitest'
import { buildAuctionListRequest, LIST_PER_PAGE, toDayEnd, toDayStart } from './build-request'

describe('buildAuctionListRequest', () => {
  it('по умолчанию отправляет только пагинацию', () => {
    expect(buildAuctionListRequest({})).toEqual({ page: 1, per_page: LIST_PER_PAGE })
  })

  it('прокидывает страницу из search params', () => {
    expect(buildAuctionListRequest({ page: 4 }).page).toBe(4)
  })

  it('мапит статусы аукциона в числовые коды', () => {
    const request = buildAuctionListRequest({ statuses: ['Auction', 'Canceled'] })
    expect(request.statuses).toEqual([2, 8])
  })

  it('передаёт торговый статус пользователя строками', () => {
    const request = buildAuctionListRequest({ status: ['Leading', 'Losing'] })
    expect(request.status).toEqual(['Leading', 'Losing'])
  })

  it('приводит даты к ISO 8601 со смещением', () => {
    const request = buildAuctionListRequest({
      load_date_from: '2026-08-01',
      load_date_to: '2026-08-03',
    })
    expect(request.load_date_from).toBe('2026-08-01T00:00:00+03:00')
    expect(request.load_date_to).toBe('2026-08-03T23:59:59+03:00')
  })

  it('не включает незаполненные фильтры в тело запроса', () => {
    const request = buildAuctionListRequest({ cargo_num: '105' })
    expect(request).toEqual({ page: 1, per_page: LIST_PER_PAGE, cargo_num: '105' })
    expect('is_available' in request).toBe(false)
  })

  it('прокидывает диапазон цены', () => {
    const request = buildAuctionListRequest({ price_from: 10000, price_to: 50000 })
    expect(request.current_price_from).toBe(10000)
    expect(request.current_price_to).toBe(50000)
  })
})

describe('границы дня', () => {
  it('начало и конец дня в московском смещении', () => {
    expect(toDayStart('2026-01-05')).toBe('2026-01-05T00:00:00+03:00')
    expect(toDayEnd('2026-01-05')).toBe('2026-01-05T23:59:59+03:00')
  })
})
