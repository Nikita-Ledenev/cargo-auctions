import { queryOptions } from '@tanstack/react-query'
import { betListResponseSchema } from '@/shared/api/contracts'
import { apiRequest } from '@/shared/api/http'

export const betKeys = {
  list: (auctionUuid: string) => ['auctions', 'bets', auctionUuid] as const,
}

export function auctionBetsQuery(auctionUuid: string) {
  return queryOptions({
    queryKey: betKeys.list(auctionUuid),
    queryFn: ({ signal }) =>
      apiRequest(`/auctions/${auctionUuid}/bets?all=true`, {
        schema: betListResponseSchema,
        signal,
      }),
  })
}
