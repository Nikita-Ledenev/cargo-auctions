import { useMutation, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import type { SetBetRequest } from '@/shared/api/contracts'
import { apiRequest } from '@/shared/api/http'
import { toast } from '@/shared/ui'
import { auctionKeys } from '@/entities/auction'

export function usePlaceBet(auctionUuid: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (price: number) => {
      const body: SetBetRequest = { price }
      return apiRequest(`/auctions/${auctionUuid}/bets`, {
        method: 'POST',
        body,
        schema: z.unknown(),
      })
    },
    onSuccess: async () => {
      toast.success('Ставка принята')
      await queryClient.invalidateQueries({ queryKey: auctionKeys.all })
    },
  })
}
