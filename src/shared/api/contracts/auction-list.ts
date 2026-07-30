import { z } from 'zod'
import {
  auctionStatusSchema,
  auctionTypeSchema,
  bidMeasurementTypeSchema,
  tradingStatusSchema,
  type AuctionType,
  type TradingStatus,
} from './enums'
import { docsSchema, loadingTypesSchema } from './common'

export const auctionListRoutePointSchema = z.object({
  city: z.string(),
  address: z.string(),
  date: z.string(),
  city_gc_id: z.number().int(),
  points_count: z.number().int(),
})

export const auctionListItemSchema = z.object({
  main: z.object({
    id: z.number().int(),
    cargo_num: z.string(),
    cargo_date: z.string(),
    auc_type: auctionTypeSchema,
    order_uid: z.string(),
    created_at: z.string(),
    priority_sort: z.number().int(),
    is_assembly: z.boolean(),
    price_per_km: z.number().nullable(),
  }),
  organizer: z.object({
    subscriber_id: z.number().int(),
    organization_id: z.number().int(),
    organization_name: z.string(),
    organization_inn: z.string(),
    organization_kpp: z.string(),
    is_hide_organization: z.boolean(),
  }),
  route: z.object({
    load: auctionListRoutePointSchema,
    unload: auctionListRoutePointSchema,
  }),
  cargo: z.object({
    name: z.string(),
    weight: z.number(),
    volume: z.number(),
    body_type: z.string(),
    truck_count: z.number().int(),
    is_cargo: z.boolean(),
    is_international: z.boolean().nullable(),
    containered: z.boolean().nullable(),
    incoterms: z.string().nullable(),
    conics: z.number().int().nullable(),
    belts: z.number().int().nullable(),
    adr: z.number().int().nullable(),
    coupling: z.boolean().nullable(),
    air_pass: z.boolean().nullable(),
    low_loader: z.boolean().nullable(),
    additional_load: z.boolean().nullable(),
    temp_from: z.number().nullable(),
    temp_to: z.number().nullable(),
    loading_types: loadingTypesSchema,
    docs: docsSchema,
    car: z
      .object({
        type: z.string(),
        weight: z.number(),
        volume: z.number(),
        width: z.number(),
        length: z.number(),
        height: z.number(),
      })
      .nullable(),
  }),
  trading: z.object({
    status: auctionStatusSchema,
    status_mobile: tradingStatusSchema,
    start_time: z.string(),
    stop_time: z.string(),
    bid_measurement_type: bidMeasurementTypeSchema.nullable(),
    can_set_bet: z.boolean(),
    allow_counter_bets: z.boolean(),
    hide_points_address_and_contacts: z.boolean(),
    direction: z.string().nullable(),
    comment: z.string().nullable(),
    is_bidder: z.boolean(),
    is_available: z.boolean(),
    is_accredited: z.boolean(),
    is_favorite: z.boolean(),
    price: z
      .object({
        start: z.number(),
        current: z.number(),
        current_no_vat: z.number(),
      })
      .nullable(),
    your: z
      .object({
        bet: z.boolean(),
        last_bet: z.number().nullable(),
      })
      .nullable(),
    red_bet_with_vat: z.boolean(),
    red_bet_no_vat: z.boolean(),
    is_last_bet_with_vat: z.boolean().nullable(),
  }),
  payment: z.object({
    form: z.string(),
    currency_code: z.string(),
    consignor: z.string().nullable(),
    consignee: z.string().nullable(),
  }),
})
export type AuctionListItem = z.infer<typeof auctionListItemSchema>

export const auctionListMetaSchema = z.object({
  current_page: z.number().int(),
  from: z.number().int(),
  last_page: z.number().int(),
  per_page: z.number().int(),
  to: z.number().int(),
  total: z.number().int(),
})
export type AuctionListMeta = z.infer<typeof auctionListMetaSchema>

export const auctionListResponseSchema = z.object({
  data: z.array(auctionListItemSchema),
  meta: auctionListMetaSchema,
})
export type AuctionListResponse = z.infer<typeof auctionListResponseSchema>

export interface AuctionListRequest {
  page?: number
  per_page?: number
  is_oldest?: boolean
  status?: TradingStatus[]
  statuses?: number[]
  cargo_num?: string
  load_city?: string
  unload_city?: string
  load_date_from?: string
  load_date_to?: string
  is_available?: boolean
  is_bidder?: boolean
  current_price_from?: number
  current_price_to?: number
  auc_type?: Exclude<AuctionType, 'Unknown'>[]
}
