import { describe, expect, it } from 'vitest'
import type { AuctionListItem } from '@/shared/api/contracts'
import { resolveCardAction, toAuctionCardVm } from './mappers'

function makeListItem(overrides?: {
  canSetBet?: boolean
  hasMyBet?: boolean
  status?: AuctionListItem['trading']['status']
  price?: AuctionListItem['trading']['price']
}): AuctionListItem {
  const hasMyBet = overrides?.hasMyBet ?? false
  return {
    main: {
      id: 1236,
      cargo_num: '00000001059',
      cargo_date: '2026-05-04T14:49:09',
      auc_type: 'Down',
      order_uid: '3a05d045-0e67-4f85-b20a-de81d18bba7a',
      created_at: '2026-05-25T11:48:20',
      priority_sort: 0,
      is_assembly: false,
      price_per_km: 199,
    },
    organizer: {
      subscriber_id: 98,
      organization_id: 340,
      organization_name: 'ЛИМ',
      organization_inn: '7703769184',
      organization_kpp: '770301001',
      is_hide_organization: false,
    },
    route: {
      load: {
        city: 'Пермь',
        address: 'Транспортная 9',
        date: '2026-05-26T09:00:00',
        city_gc_id: 59,
        points_count: 1,
      },
      unload: {
        city: 'Москва',
        address: 'Складская 1',
        date: '2026-05-28T09:00:00',
        city_gc_id: 77,
        points_count: 1,
      },
    },
    cargo: {
      name: 'Мороженое',
      weight: 10,
      volume: 40,
      body_type: 'рефрижератор',
      truck_count: 1,
      is_cargo: true,
      is_international: null,
      containered: null,
      incoterms: null,
      conics: null,
      belts: null,
      adr: null,
      coupling: null,
      air_pass: null,
      low_loader: null,
      additional_load: null,
      temp_from: -18,
      temp_to: -12,
      loading_types: { side: false, top: false, rear: true, full: false },
      docs: { tir: false, cmr: false, t1: false, med: true },
      car: null,
    },
    trading: {
      status: overrides?.status ?? 'Auction',
      status_mobile: hasMyBet ? 'Leading' : 'NotParticipating',
      start_time: '2026-05-26T09:00:00',
      stop_time: '2026-05-26T18:00:00',
      bid_measurement_type: 'PerRoute',
      can_set_bet: overrides?.canSetBet ?? true,
      allow_counter_bets: false,
      hide_points_address_and_contacts: false,
      direction: null,
      comment: null,
      is_bidder: hasMyBet,
      is_available: overrides?.canSetBet ?? true,
      is_accredited: true,
      is_favorite: false,
      price:
        overrides?.price !== undefined
          ? overrides.price
          : { start: 30000, current: 28000, current_no_vat: 23333.33 },
      your: hasMyBet ? { bet: true, last_bet: 28000 } : null,
      red_bet_with_vat: false,
      red_bet_no_vat: false,
      is_last_bet_with_vat: null,
    },
    payment: {
      form: 'Безналичная с НДС',
      currency_code: '643',
      consignor: null,
      consignee: null,
    },
  }
}

describe('resolveCardAction', () => {
  it('предлагает сделать ставку, когда ставки нет и торги доступны', () => {
    expect(resolveCardAction(makeListItem({ canSetBet: true, hasMyBet: false }))).toBe('place')
  })

  it('предлагает изменить ставку, когда своя ставка уже есть', () => {
    expect(resolveCardAction(makeListItem({ canSetBet: true, hasMyBet: true }))).toBe('change')
  })

  it('ведёт смотреть ставки, когда ставить нельзя, но торги были', () => {
    expect(resolveCardAction(makeListItem({ canSetBet: false, status: 'Finished' }))).toBe('viewBets')
  })

  it('отключает действие на этапе планирования', () => {
    expect(resolveCardAction(makeListItem({ canSetBet: false, status: 'Planning' }))).toBe(
      'unavailable',
    )
  })
})

describe('toAuctionCardVm', () => {
  it('маппит основные поля', () => {
    const vm = toAuctionCardVm(makeListItem({ hasMyBet: true }))

    expect(vm.uuid).toBe('3a05d045-0e67-4f85-b20a-de81d18bba7a')
    expect(vm.cargoNum).toBe('00000001059')
    expect(vm.loadCity).toBe('Пермь')
    expect(vm.unloadCity).toBe('Москва')
    expect(vm.currentPrice).toBe(28000)
    expect(vm.pricePerKm).toBe(199)
    expect(vm.hasMyBet).toBe(true)
    expect(vm.myLastBet).toBe(28000)
  })

  it('корректно обрабатывает отсутствие цены', () => {
    const vm = toAuctionCardVm(makeListItem({ price: null }))
    expect(vm.currentPrice).toBeNull()
    expect(vm.currentPriceNoVat).toBeNull()
  })
})
