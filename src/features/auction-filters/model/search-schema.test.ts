import { describe, expect, it } from 'vitest'
import { auctionsSearchSchema, countActiveFilters } from './search-schema'

describe('auctionsSearchSchema', () => {
  it('парсит валидные параметры', () => {
    const result = auctionsSearchSchema.parse({
      page: 3,
      cargo_num: '00000001059',
      auc_type: ['Down', 'Up'],
      statuses: ['Auction'],
      status: ['Leading'],
      load_city: 'Пермь',
      load_date_from: '2026-08-01',
      is_available: true,
      price_from: 10000,
    })

    expect(result.page).toBe(3)
    expect(result.auc_type).toEqual(['Down', 'Up'])
    expect(result.load_city).toBe('Пермь')
  })

  it('пустой объект даёт пустые фильтры без падения', () => {
    expect(auctionsSearchSchema.parse({})).toEqual({})
  })

  it('невалидная страница заменяется на fallback', () => {
    expect(auctionsSearchSchema.parse({ page: -2 }).page).toBeUndefined()
    expect(auctionsSearchSchema.parse({ page: 1.5 }).page).toBeUndefined()
    expect(auctionsSearchSchema.parse({ page: 'abc' }).page).toBeUndefined()
  })

  it('неизвестный enum отбрасывается целиком', () => {
    expect(auctionsSearchSchema.parse({ auc_type: ['Down', 'Hacked'] }).auc_type).toBeUndefined()
    expect(auctionsSearchSchema.parse({ statuses: ['Unknown'] }).statuses).toBeUndefined()
  })

  it('город не из словаря отбрасывается', () => {
    expect(auctionsSearchSchema.parse({ load_city: 'Атлантида' }).load_city).toBeUndefined()
  })

  it('дата не в формате YYYY-MM-DD отбрасывается', () => {
    expect(auctionsSearchSchema.parse({ load_date_from: '01.08.2026' }).load_date_from).toBeUndefined()
  })

  it('булевы флаги принимают только true', () => {
    expect(auctionsSearchSchema.parse({ is_available: false }).is_available).toBeUndefined()
    expect(auctionsSearchSchema.parse({ is_bidder: 'yes' }).is_bidder).toBeUndefined()
  })

  it('отрицательная цена отбрасывается', () => {
    expect(auctionsSearchSchema.parse({ price_from: -100 }).price_from).toBeUndefined()
  })
})

describe('countActiveFilters', () => {
  it('не учитывает страницу', () => {
    expect(countActiveFilters({ page: 5 })).toBe(0)
  })

  it('считает заполненные фильтры', () => {
    expect(
      countActiveFilters({ cargo_num: '105', auc_type: ['Down'], is_available: true }),
    ).toBe(3)
  })
})
