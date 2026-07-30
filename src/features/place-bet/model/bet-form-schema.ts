import { z } from 'zod'
import type { AuctionType } from '@/shared/api/contracts'
import type { BetConstraints } from '@/entities/auction'

const formatPrice = (value: number) => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`

export function createBetFormSchema(aucType: AuctionType, constraints: BetConstraints) {
  return z.object({
    price: z
      .number('Укажите цену ставки')
      .positive('Цена должна быть больше 0')
      .superRefine((price, ctx) => {
        const { min, max, step, current, available } = constraints

        if (min !== null && price < min) {
          ctx.addIssue({ code: 'custom', message: `Минимальная цена — ${formatPrice(min)}` })
          return
        }
        if (max !== null && price > max) {
          ctx.addIssue({ code: 'custom', message: `Максимальная цена — ${formatPrice(max)}` })
          return
        }

        if (aucType === 'FixPrice') {
          if (available !== null && price !== available) {
            ctx.addIssue({ code: 'custom', message: `Ставка должна быть равна ${formatPrice(available)}` })
          }
          return
        }

        if ((aucType === 'Down' || aucType === 'Up') && step !== null && current !== null) {
          const improvement = aucType === 'Down' ? current - price : price - current
          if (improvement < step) {
            const boundary = aucType === 'Down' ? current - step : current + step
            const direction = aucType === 'Down' ? 'не выше' : 'не ниже'
            ctx.addIssue({
              code: 'custom',
              message: `Следующая ставка должна быть ${direction} ${formatPrice(boundary)}`,
            })
            return
          }
          if (Math.abs(Math.round(improvement / step) * step - improvement) > 0.001) {
            ctx.addIssue({ code: 'custom', message: `Шаг ставки — ${formatPrice(step)}` })
          }
        }
      }),
  })
}

export type BetFormValues = z.infer<ReturnType<typeof createBetFormSchema>>
