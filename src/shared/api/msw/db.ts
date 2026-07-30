import type { AuctionListItem, AuctionShowResponse, BetItem } from '../contracts'
import { createSeedAuctions } from './seed'

export interface AuctionRecord {
  uuid: string
  list: AuctionListItem
  show: AuctionShowResponse
  bets: BetItem[]
}

class AuctionDb {
  readonly auctions = new Map<string, AuctionRecord>()
  nextBetId = 5000

  constructor() {
    for (const record of createSeedAuctions()) {
      this.auctions.set(record.uuid, record)
    }
  }

  find(uuid: string): AuctionRecord | undefined {
    return this.auctions.get(uuid)
  }

  all(): AuctionRecord[] {
    return [...this.auctions.values()]
  }
}

export const db = new AuctionDb()
