import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import {
  auctionListResponseSchema,
  auctionShowResponseSchema,
  type AuctionListRequest,
} from '@/shared/api/contracts'
import { apiRequest } from '@/shared/api/http'

export const auctionKeys = {
  all: ['auctions'] as const,
  lists: () => [...auctionKeys.all, 'list'] as const,
  list: (body: AuctionListRequest) => [...auctionKeys.lists(), body] as const,
  details: () => [...auctionKeys.all, 'detail'] as const,
  detail: (uuid: string) => [...auctionKeys.details(), uuid] as const,
}

export function auctionListQuery(body: AuctionListRequest) {
  return queryOptions({
    queryKey: auctionKeys.list(body),
    queryFn: ({ signal }) =>
      apiRequest('/auctions/list', {
        method: 'POST',
        body,
        schema: auctionListResponseSchema,
        signal,
      }),
    placeholderData: keepPreviousData,
  })
}

export function auctionDetailQuery(uuid: string) {
  return queryOptions({
    queryKey: auctionKeys.detail(uuid),
    queryFn: ({ signal }) =>
      apiRequest(`/auctions/${uuid}`, { schema: auctionShowResponseSchema, signal }),
  })
}
