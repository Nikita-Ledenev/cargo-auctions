import { z } from 'zod'
import { auctionStatusSchema, auctionTypeSchema, tradingStatusSchema } from '@/shared/api/contracts'
import { CITY_NAMES } from '@/shared/config/cities'

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const citySchema = z.string().refine((value) => CITY_NAMES.includes(value))

export const auctionsSearchSchema = z.object({
  page: z.number().int().min(1).optional().catch(undefined),
  cargo_num: z.string().trim().min(1).optional().catch(undefined),
  status: z.array(tradingStatusSchema.exclude(['Unknown'])).min(1).optional().catch(undefined),
  statuses: z.array(auctionStatusSchema.exclude(['Unknown'])).min(1).optional().catch(undefined),
  auc_type: z.array(auctionTypeSchema.exclude(['Unknown'])).min(1).optional().catch(undefined),
  load_city: citySchema.optional().catch(undefined),
  unload_city: citySchema.optional().catch(undefined),
  load_date_from: dateSchema.optional().catch(undefined),
  load_date_to: dateSchema.optional().catch(undefined),
  is_available: z.literal(true).optional().catch(undefined),
  is_bidder: z.literal(true).optional().catch(undefined),
  price_from: z.number().positive().optional().catch(undefined),
  price_to: z.number().positive().optional().catch(undefined),
})

export type AuctionsSearch = z.infer<typeof auctionsSearchSchema>

export type AuctionsFilters = Omit<AuctionsSearch, 'page'>

export function countActiveFilters(search: AuctionsSearch): number {
  return Object.entries(search)
    .filter(([key]) => key !== 'page')
    .filter(([, value]) => (Array.isArray(value) ? value.length > 0 : value !== undefined)).length
}
