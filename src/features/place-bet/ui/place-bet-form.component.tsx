import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema'
import type { AuctionType } from '@/shared/api/contracts'
import { ApiError } from '@/shared/api/http'
import { formatMoney } from '@/shared/lib/format'
import { toast } from '@/shared/ui'
import type { BetConstraints } from '@/entities/auction'
import { createBetFormSchema, type BetFormValues } from '../model/bet-form-schema'
import { usePlaceBet } from '../model/use-place-bet'
import styles from './place-bet-form.module.css'

interface PlaceBetFormProps {
  auctionUuid: string
  aucType: AuctionType
  constraints: BetConstraints
  myLastBet: number | null
  onSuccess?: () => void
}

export function PlaceBetForm({
  auctionUuid,
  aucType,
  constraints,
  myLastBet,
  onSuccess,
}: PlaceBetFormProps) {
  const schema = useMemo(() => createBetFormSchema(aucType, constraints), [aucType, constraints])
  const placeBet = usePlaceBet(auctionUuid)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BetFormValues>({
    resolver: standardSchemaResolver(schema),
    defaultValues: {
      price: constraints.available ?? undefined,
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      await placeBet.mutateAsync(values.price)
      onSuccess?.()
    } catch (error) {
      if (error instanceof ApiError && error.status === 422 && error.fieldErrors.length > 0) {
        for (const fieldError of error.fieldErrors) {
          if (fieldError.field === 'price') {
            setError('price', { type: 'server', message: fieldError.message })
          }
        }
        toast.error('Ставка не прошла валидацию')
      } else {
        toast.error(error instanceof ApiError ? error.message : 'Не удалось отправить ставку')
      }
    }
  })

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <label className={styles.field}>
        <span className={styles.label}>Цена ставки с НДС, ₽</span>
        <input
          className="input"
          type="number"
          step="any"
          inputMode="decimal"
          aria-invalid={errors.price ? true : undefined}
          {...register('price', { valueAsNumber: true })}
        />
        {errors.price && <span className={styles.error}>{errors.price.message}</span>}
      </label>

      <div className={styles.hints}>
        {constraints.available !== null && (
          <p>
            Доступная цена: <b>{formatMoney(constraints.available)}</b>
          </p>
        )}
        {constraints.step !== null && (
          <p>
            Шаг ставки: <b>{formatMoney(constraints.step)}</b>
          </p>
        )}
        {(constraints.min !== null || constraints.max !== null) && (
          <p>
            Диапазон: {formatMoney(constraints.min)} — {formatMoney(constraints.max)}
          </p>
        )}
        {myLastBet !== null && <p>Ваша текущая ставка: {formatMoney(myLastBet)}</p>}
      </div>

      <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
        {isSubmitting ? 'Отправляем…' : myLastBet !== null ? 'Изменить ставку' : 'Сделать ставку'}
      </button>
    </form>
  )
}
