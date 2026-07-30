import { z } from 'zod'

export const auctionTypeSchema = z.enum(['Request', 'Up', 'Down', 'FixPrice', 'Unknown'])
export type AuctionType = z.infer<typeof auctionTypeSchema>

export const auctionStatusSchema = z.enum([
  'Planning',
  'Auction',
  'DeterminateWinner',
  'WaitDeal',
  'InProgress',
  'Finished',
  'Stopped',
  'Canceled',
  'Unknown',
])
export type AuctionStatus = z.infer<typeof auctionStatusSchema>

export const tradingStatusSchema = z.enum([
  'NotParticipating',
  'Leading',
  'Losing',
  'OnPending',
  'Confirmed',
  'ChoosingWinner',
  'Winner',
  'Accepted',
  'Unknown',
])
export type TradingStatus = z.infer<typeof tradingStatusSchema>

export const bidMeasurementTypeSchema = z.enum(['PerRoute', 'PerKm', 'Unknown'])
export type BidMeasurementType = z.infer<typeof bidMeasurementTypeSchema>

export const operationTypeSchema = z.enum(['Loading', 'Unloading', 'Unknown'])
export type OperationType = z.infer<typeof operationTypeSchema>

export const paymentDelayTypeSchema = z.enum(['CalendarDays', 'WorkDays', 'Unknown'])
export type PaymentDelayType = z.infer<typeof paymentDelayTypeSchema>

export const AUCTION_STATUS_CODES: Record<AuctionStatus, number> = {
  Planning: 1,
  Auction: 2,
  DeterminateWinner: 3,
  WaitDeal: 4,
  InProgress: 5,
  Finished: 6,
  Stopped: 7,
  Canceled: 8,
  Unknown: 0,
}
