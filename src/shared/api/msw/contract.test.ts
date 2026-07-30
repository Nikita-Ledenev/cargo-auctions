import { describe, expect, it } from 'vitest'
import {
  auctionListItemSchema,
  auctionShowResponseSchema,
  betItemSchema,
} from '../contracts'
import { CURRENT_USER } from '@/shared/config/session'
import { createSeedAuctions } from './seed'
import { applyBet, validateBetPrice } from './handlers'
import type { AuctionRecord } from './db'

function findRecord(
  records: AuctionRecord[],
  predicate: (record: AuctionRecord) => boolean,
): AuctionRecord {
  const record = records.find(predicate)
  if (!record) throw new Error('в seed не нашлось подходящего аукциона')
  return record
}

describe('seed соответствует OpenAPI-контрактам', () => {
  const records = createSeedAuctions()

  it('генерирует непустой набор с edge cases', () => {
    expect(records.length).toBeGreaterThanOrEqual(30)
    expect(records.some((r) => r.show.trading.hide_bets_history)).toBe(true)
    expect(records.some((r) => !r.show.trading.can_set_bet)).toBe(true)
    expect(records.some((r) => r.show.trading.hide_points_address_and_contacts)).toBe(true)
    expect(records.some((r) => r.show.trading.no_view_cargo_price)).toBe(true)
    expect(records.some((r) => r.bets.length === 0)).toBe(true)
    expect(records.some((r) => r.bets.some((bet) => bet.is_rejected && bet.cancel_reason))).toBe(true)
  })

  it('каждый элемент списка проходит auctionListItemSchema', () => {
    for (const record of records) {
      expect(() => auctionListItemSchema.parse(record.list)).not.toThrow()
    }
  })

  it('каждая деталка проходит auctionShowResponseSchema', () => {
    for (const record of records) {
      expect(() => auctionShowResponseSchema.parse(record.show)).not.toThrow()
    }
  })

  it('каждая ставка проходит betItemSchema', () => {
    for (const record of records) {
      for (const bet of record.bets) {
        expect(() => betItemSchema.parse(bet)).not.toThrow()
      }
    }
  })

  it('uuid деталки и списка согласованы', () => {
    for (const record of records) {
      expect(record.list.main.order_uid).toBe(record.uuid)
      expect(record.show.main.order_uid).toBe(record.uuid)
    }
  })
})

describe('validateBetPrice', () => {
  const records = createSeedAuctions()
  const down = findRecord(
    records,
    (r) => r.show.main.auc_type === 'Down' && r.show.trading.can_set_bet && r.bets.length > 0,
  )
  const closed = findRecord(records, (r) => !r.show.trading.can_set_bet)

  it('отклоняет ставку при can_set_bet = false', () => {
    expect(validateBetPrice(closed, 10000)[0]?.code).toBe('bet_not_allowed')
  })

  it('требует число больше нуля', () => {
    expect(validateBetPrice(down, undefined)[0]?.code).toBe('required')
    expect(validateBetPrice(down, -5)[0]?.code).toBe('gt_value')
  })

  it('проверяет минимум', () => {
    const min = down.show.trading.price.min
    if (min === null) throw new Error('у Down-аукциона ожидается min')
    expect(validateBetPrice(down, min - 1000)[0]?.code).toBe('min_value')
  })

  it('требует улучшение цены минимум на шаг и кратность шагу', () => {
    const { current, step } = down.show.trading.price
    if (current === null || step === null) throw new Error('ожидались current и step')
    expect(validateBetPrice(down, current - step / 2)[0]?.code).toBe('step_value')
    expect(validateBetPrice(down, current - step * 1.5)[0]?.code).toBe('step_mismatch')
  })

  it('принимает корректную ставку', () => {
    const { current, step } = down.show.trading.price
    if (current === null || step === null) throw new Error('ожидались current и step')
    expect(validateBetPrice(down, current - step)).toEqual([])
  })
})

describe('applyBet мутирует состояние консистентно', () => {
  const records = createSeedAuctions()
  const down = findRecord(
    records,
    (r) =>
      r.show.main.auc_type === 'Down' &&
      r.show.trading.can_set_bet &&
      r.bets.length > 0 &&
      !r.show.trading.hide_places,
  )
  const step = down.show.trading.price.step
  const current = down.show.trading.price.current
  if (step === null || current === null) throw new Error('ожидались current и step')

  const price = current - step
  const betsBefore = down.bets.length
  applyBet(down, price)

  it('добавляет ставку текущего пользователя первой в истории', () => {
    expect(down.bets.length).toBe(betsBefore + 1)
    expect(down.bets[0].subscriber_id).toBe(CURRENT_USER.subscriberId)
    expect(down.bets[0].price_with_vat).toBe(price)
  })

  it('лучшая цена получает первое место в рейтинге', () => {
    expect(down.bets[0].place).toBe(1)
  })

  it('обновляет цену и статус в деталке', () => {
    expect(down.show.trading.price.current).toBe(price)
    expect(down.show.trading.price.available).toBe(price - step)
    expect(down.show.trading.status_mobile).toBe('Leading')
    expect(down.show.trading.your.bet).toBe(true)
    expect(down.show.trading.your.last_bet).toBe(price)
  })

  it('зеркалит изменения в элемент списка', () => {
    expect(down.list.trading.price?.current).toBe(price)
    expect(down.list.trading.status_mobile).toBe('Leading')
    expect(down.list.trading.your).toEqual({ bet: true, last_bet: price })
    expect(down.list.trading.is_bidder).toBe(true)
  })

  it('мутированное состояние по-прежнему проходит контракты', () => {
    expect(() => auctionShowResponseSchema.parse(down.show)).not.toThrow()
    expect(() => auctionListItemSchema.parse(down.list)).not.toThrow()
  })
})
