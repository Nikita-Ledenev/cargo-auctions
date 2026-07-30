import { describe, expect, it } from 'vitest'
import type { BetConstraints } from '@/entities/auction'
import { createBetFormSchema } from './bet-form-schema'

const downConstraints: BetConstraints = {
  min: 20000,
  max: 30000,
  step: 500,
  available: 27500,
  current: 28000,
}

function firstError(result: { success: boolean; error?: { issues: Array<{ message: string }> } }) {
  return result.error?.issues[0]?.message
}

describe('createBetFormSchema (Down)', () => {
  const schema = createBetFormSchema('Down', downConstraints)

  it('принимает корректную ставку', () => {
    expect(schema.safeParse({ price: 27500 }).success).toBe(true)
    expect(schema.safeParse({ price: 26000 }).success).toBe(true)
  })

  it('цена обязательна', () => {
    const result = schema.safeParse({ price: undefined })
    expect(result.success).toBe(false)
    expect(firstError(result)).toBe('Укажите цену ставки')
  })

  it('цена должна быть больше нуля', () => {
    const result = schema.safeParse({ price: -100 })
    expect(result.success).toBe(false)
    expect(firstError(result)).toBe('Цена должна быть больше 0')
  })

  it('не пропускает цену ниже минимума', () => {
    const result = schema.safeParse({ price: 19500 })
    expect(result.success).toBe(false)
    expect(firstError(result)).toContain('Минимальная цена')
  })

  it('не пропускает цену выше максимума', () => {
    const result = schema.safeParse({ price: 31000 })
    expect(result.success).toBe(false)
    expect(firstError(result)).toContain('Максимальная цена')
  })

  it('требует улучшить цену минимум на шаг', () => {
    const result = schema.safeParse({ price: 27800 })
    expect(result.success).toBe(false)
    expect(firstError(result)).toContain('не выше')
  })

  it('требует кратность шагу', () => {
    const result = schema.safeParse({ price: 27300 })
    expect(result.success).toBe(false)
    expect(firstError(result)).toContain('Шаг ставки')
  })
})

describe('createBetFormSchema (Up)', () => {
  const schema = createBetFormSchema('Up', {
    min: 30000,
    max: 50000,
    step: 1000,
    available: 41000,
    current: 40000,
  })

  it('требует повышение минимум на шаг', () => {
    expect(schema.safeParse({ price: 40500 }).success).toBe(false)
    expect(schema.safeParse({ price: 41000 }).success).toBe(true)
  })
})

describe('createBetFormSchema (FixPrice)', () => {
  const schema = createBetFormSchema('FixPrice', {
    min: null,
    max: null,
    step: null,
    available: 35000,
    current: 35000,
  })

  it('принимает только фиксированную цену', () => {
    expect(schema.safeParse({ price: 35000 }).success).toBe(true)
    const result = schema.safeParse({ price: 34000 })
    expect(result.success).toBe(false)
    expect(firstError(result)).toContain('равна')
  })
})

describe('createBetFormSchema (Request)', () => {
  const schema = createBetFormSchema('Request', {
    min: null,
    max: null,
    step: null,
    available: null,
    current: null,
  })

  it('без ограничений достаточно положительной цены', () => {
    expect(schema.safeParse({ price: 1 }).success).toBe(true)
    expect(schema.safeParse({ price: 0 }).success).toBe(false)
  })
})
