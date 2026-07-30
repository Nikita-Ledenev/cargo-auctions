import { CITIES, type City } from '@/shared/config/cities'
import { CURRENT_USER } from '@/shared/config/session'
import type {
  AuctionListItem,
  AuctionShowResponse,
  AuctionStatus,
  AuctionType,
  BetItem,
  TradingStatus,
} from '../contracts'
import type { AuctionRecord } from './db'

const VAT_RATE = 1.2

function mulberry32(seed: number) {
  let state = seed
  return () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(20260730)

function randInt(min: number, max: number): number {
  return min + Math.floor(rand() * (max - min + 1))
}

function pick<T>(items: T[]): T {
  return items[Math.floor(rand() * items.length)]
}

function makeUuid(index: number): string {
  const hex = () => Math.floor(rand() * 16).toString(16)
  const block = (length: number) => Array.from({ length }, hex).join('')
  return `${block(8)}-${block(4)}-4${block(3)}-8${block(3)}-${String(index).padStart(4, '0')}${block(8)}`
}

function toLocalIso(timestamp: number): string {
  const date = new Date(timestamp)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function noVat(price: number): number {
  return Math.round((price / VAT_RATE) * 100) / 100
}

const DAY = 24 * 60 * 60 * 1000
const HOUR = 60 * 60 * 1000

const CARGO_NAMES = [
  'Мороженое',
  'Стройматериалы',
  'Металлопрокат',
  'Бытовая техника',
  'Продукты питания',
  'Мебель',
  'Автозапчасти',
  'Бумага и картон',
  'Промышленное оборудование',
  'Напитки',
]

const BODY_TYPES = ['тентованный', 'рефрижератор', 'фургон', 'бортовой', 'изотермический']

const ADDRESSES = ['Транспортная 9', 'Заводская 12', 'Логистическая 3', 'Индустриальная 27', 'Складская 1']

const ORGANIZERS = [
  { organizationId: 340, subscriberId: 98, name: 'ЛИМ', inn: '7703769184', kpp: '770301001' },
  { organizationId: 351, subscriberId: 102, name: 'ТрансСнаб', inn: '7710458200', kpp: '771001001' },
  { organizationId: 362, subscriberId: 107, name: 'КаргоЛайн', inn: '5904312877', kpp: '590401001' },
  { organizationId: 373, subscriberId: 111, name: 'Уральская ТК', inn: '6671255301', kpp: '667101001' },
]

const CARRIERS = [
  { organizationId: 21, subscriberId: 31, name: 'ТК Восток', inn: '5902988001', contact: 'Иванов Иван' },
  { organizationId: 22, subscriberId: 32, name: 'АвтоТрейд Логистик', inn: '7712345678', contact: 'Петров Пётр' },
  { organizationId: 23, subscriberId: 33, name: 'ГрузСервис', inn: '1655098765', contact: 'Сидорова Анна' },
  { organizationId: 24, subscriberId: 34, name: 'МагистральТранс', inn: '6316774321', contact: 'Кузнецов Олег' },
]

interface SeedOptions {
  aucType: Exclude<AuctionType, 'Unknown'>
  status: AuctionStatus
  myStatus: TradingStatus
  canSetBet: boolean
  betsCount: number
  withMyBet?: boolean
  myBetIsWin?: boolean
  hideBetsHistory?: boolean
  hidePoints?: boolean
  hidePlaces?: boolean
  noViewCargoPrice?: boolean
  withCanceledBet?: boolean
  noStartPrice?: boolean
  createdHoursAgo: number
}

let auctionCounter = 0
let betCounter = 0

function makeBet(params: {
  auctionId: number
  price: number
  createdAt: number
  mine: boolean
  carrierIndex: number
  place: number | null
  isWin?: boolean
  isRejected?: boolean
  cancelReason?: string
  paymentForm: string
}): BetItem {
  const carrier = params.mine
    ? {
        organizationId: CURRENT_USER.organizationId,
        subscriberId: CURRENT_USER.subscriberId,
        name: CURRENT_USER.organizationName,
        inn: CURRENT_USER.organizationInn,
        contact: CURRENT_USER.contactName,
      }
    : CARRIERS[params.carrierIndex % CARRIERS.length]

  betCounter += 1
  return {
    id: betCounter,
    created_at: toLocalIso(params.createdAt),
    auction_id: params.auctionId,
    subscriber_id: carrier.subscriberId,
    contact_name: carrier.contact,
    contact_phone: params.mine ? CURRENT_USER.contactPhone : '',
    price_with_vat: params.price,
    price_no_vat: noVat(params.price),
    organization_id: carrier.organizationId,
    organization_inn: carrier.inn,
    organization_name: carrier.name,
    transporter_comment: null,
    is_rejected: params.isRejected ?? false,
    is_counter: false,
    place: params.place,
    is_win: params.isWin ?? false,
    run_number: 0,
    cancel_reason: params.cancelReason ?? '',
    price_info: {
      price_with_vat: params.price,
      price_no_vat: noVat(params.price),
      payment_type: params.paymentForm,
      vat_rate: '20',
    },
  }
}

export function recalculatePlaces(bets: BetItem[], aucType: AuctionType, hidePlaces: boolean): void {
  const active = bets.filter((bet) => !bet.is_rejected)
  const sorted = [...active].sort((a, b) =>
    aucType === 'Up' ? b.price_with_vat - a.price_with_vat : a.price_with_vat - b.price_with_vat,
  )
  for (const bet of bets) {
    if (bet.is_rejected) {
      bet.place = null
    } else {
      const index = sorted.indexOf(bet)
      bet.place = hidePlaces ? null : index + 1
    }
  }
}

function makeAuction(options: SeedOptions): AuctionRecord {
  auctionCounter += 1
  const index = auctionCounter
  const id = 1200 + index
  const uuid = makeUuid(index)
  const now = Date.now()
  const createdAt = now - options.createdHoursAgo * HOUR

  const organizer = pick(ORGANIZERS)
  const loadCity: City = pick(CITIES)
  let unloadCity: City = pick(CITIES)
  while (unloadCity.gcId === loadCity.gcId) {
    unloadCity = pick(CITIES)
  }

  const loadDate = now + randInt(1, 8) * DAY + 9 * HOUR
  const unloadDate = loadDate + randInt(1, 3) * DAY
  const distance = randInt(300, 2200)
  const cargoName = pick(CARGO_NAMES)
  const bodyType = pick(BODY_TYPES)
  const weight = randInt(2, 20)
  const volume = randInt(12, 90)
  const paymentForm = 'Безналичная с НДС'

  const startPrice = options.noStartPrice ? null : randInt(60, 240) * 500
  const step = pick([500, 1000, 2000])

  const isTradingActive = options.status === 'Auction'
  const startTime = isTradingActive ? now - 2 * HOUR : createdAt + HOUR
  const stopTime = isTradingActive ? now + randInt(2, 30) * HOUR : startTime + 6 * HOUR

  const bets: BetItem[] = []
  let currentPrice = startPrice

  if (options.betsCount > 0 && startPrice !== null) {
    const direction = options.aucType === 'Up' ? 1 : -1
    for (let i = 0; i < options.betsCount; i += 1) {
      const isLast = i === options.betsCount - 1
      const mine = Boolean(options.withMyBet) && (options.myStatus === 'Losing' ? i === 0 : isLast)
      const price = startPrice + direction * step * (i + 1)
      bets.push(
        makeBet({
          auctionId: id,
          price,
          createdAt: startTime + (i + 1) * 12 * 60 * 1000,
          mine,
          carrierIndex: i,
          place: null,
          isWin: mine ? options.myBetIsWin : options.status === 'Finished' && isLast,
          paymentForm,
        }),
      )
      currentPrice = price
    }
  }

  if (options.withCanceledBet && startPrice !== null) {
    bets.push(
      makeBet({
        auctionId: id,
        price: startPrice - step,
        createdAt: startTime + 5 * 60 * 1000,
        mine: false,
        carrierIndex: 3,
        place: null,
        isRejected: true,
        cancelReason: 'Ставка отменена перевозчиком',
        paymentForm,
      }),
    )
  }

  recalculatePlaces(bets, options.aucType, Boolean(options.hidePlaces))
  bets.sort((a, b) => (a.created_at < b.created_at ? 1 : -1))

  const myBet = bets.find((bet) => bet.subscriber_id === CURRENT_USER.subscriberId && !bet.is_rejected)
  const hasMyBet = Boolean(myBet)

  const availablePrice =
    currentPrice === null
      ? null
      : options.aucType === 'FixPrice'
        ? currentPrice
        : options.aucType === 'Up'
          ? currentPrice + step
          : currentPrice - step

  const minPrice =
    startPrice === null ? null : options.aucType === 'Up' ? startPrice : Math.max(startPrice - 20 * step, step)
  const maxPrice = startPrice === null ? null : options.aucType === 'Up' ? startPrice + 20 * step : startPrice

  const pricePerKm =
    currentPrice === null || distance === 0 ? 0 : Math.round((noVat(currentPrice) / distance) * 100) / 100

  const cargoPrice = options.noViewCargoPrice ? '0' : String(randInt(200, 900) * 1000)

  const list: AuctionListItem = {
    main: {
      id,
      cargo_num: String(1059 + index).padStart(11, '0'),
      cargo_date: toLocalIso(createdAt - 2 * DAY),
      auc_type: options.aucType,
      order_uid: uuid,
      created_at: toLocalIso(createdAt),
      priority_sort: 0,
      is_assembly: false,
      price_per_km: currentPrice === null ? null : pricePerKm,
    },
    organizer: {
      subscriber_id: organizer.subscriberId,
      organization_id: organizer.organizationId,
      organization_name: organizer.name,
      organization_inn: organizer.inn,
      organization_kpp: organizer.kpp,
      is_hide_organization: false,
    },
    route: {
      load: {
        city: loadCity.name,
        address: options.hidePoints ? '' : pick(ADDRESSES),
        date: toLocalIso(loadDate),
        city_gc_id: loadCity.gcId,
        points_count: 1,
      },
      unload: {
        city: unloadCity.name,
        address: options.hidePoints ? '' : pick(ADDRESSES),
        date: toLocalIso(unloadDate),
        city_gc_id: unloadCity.gcId,
        points_count: 1,
      },
    },
    cargo: {
      name: cargoName,
      weight,
      volume,
      body_type: bodyType,
      truck_count: 1,
      is_cargo: true,
      is_international: null,
      containered: null,
      incoterms: null,
      conics: null,
      belts: null,
      adr: null,
      coupling: null,
      air_pass: null,
      low_loader: null,
      additional_load: null,
      temp_from: bodyType === 'рефрижератор' ? -18 : null,
      temp_to: bodyType === 'рефрижератор' ? -12 : null,
      loading_types: { side: false, top: false, rear: true, full: false },
      docs: { tir: false, cmr: false, t1: false, med: bodyType === 'рефрижератор' },
      car: null,
    },
    trading: {
      status: options.status,
      status_mobile: options.myStatus,
      start_time: toLocalIso(startTime),
      stop_time: toLocalIso(stopTime),
      bid_measurement_type: 'PerRoute',
      can_set_bet: options.canSetBet,
      allow_counter_bets: false,
      hide_points_address_and_contacts: Boolean(options.hidePoints),
      direction: null,
      comment: null,
      is_bidder: hasMyBet,
      is_available: options.canSetBet,
      is_accredited: true,
      is_favorite: false,
      price:
        currentPrice === null || startPrice === null
          ? null
          : {
              start: startPrice,
              current: currentPrice,
              current_no_vat: noVat(currentPrice),
            },
      your: hasMyBet ? { bet: true, last_bet: myBet?.price_with_vat ?? null } : null,
      red_bet_with_vat: false,
      red_bet_no_vat: false,
      is_last_bet_with_vat: hasMyBet ? true : null,
    },
    payment: {
      form: paymentForm,
      currency_code: '643',
      consignor: null,
      consignee: null,
    },
  }

  const routePoints = [
    { opType: 'Loading' as const, city: loadCity, date: loadDate, rowNum: 1 },
    { opType: 'Unloading' as const, city: unloadCity, date: unloadDate, rowNum: 2 },
  ]

  const show: AuctionShowResponse = {
    main: {
      id,
      cargo_num: list.main.cargo_num,
      cargo_date: list.main.cargo_date,
      order_uid: uuid,
      auc_type: options.aucType,
      created_at: list.main.created_at,
    },
    organizer: {
      subscriber_id: organizer.subscriberId,
      subscriber_code: String(10000 + organizer.subscriberId),
      infobase_code: 'RU_Cargo_01',
      organization_name: organizer.name,
      organization_inn: organizer.inn,
      organization_kpp: organizer.kpp,
      organization_id: organizer.organizationId,
    },
    contacts: options.hidePoints
      ? []
      : [
          {
            name: 'Логинова Мария',
            phone: '+79120000000',
            work_phone: null,
            uid: makeUuid(900 + index),
            email: 'logist@example.com',
          },
        ],
    cargo: {
      price: cargoPrice,
      currency: 643,
      is_international: false,
      distance,
      truck_count: 1,
      body_type: bodyType,
      temp_from: list.cargo.temp_from,
      temp_to: list.cargo.temp_to,
      conics: null,
      belts: null,
      adr: null,
      coupling: null,
      air_pass: null,
      low_loader: null,
      additional_load: null,
      containered: false,
      container_type: null,
      container_size: null,
      loading_types: list.cargo.loading_types,
      docs: list.cargo.docs,
      car: {
        type: 'Тягач',
        weight: 20,
        volume: 82,
        width: 2.4,
        length: 13.6,
        height: 2.7,
      },
    },
    trading: {
      status: options.status,
      status_mobile: options.myStatus,
      start_time: list.trading.start_time,
      stop_time: list.trading.stop_time,
      bid_measurement_type: 'PerRoute',
      can_set_bet: options.canSetBet,
      allow_counter_bets: false,
      hide_bets_history: Boolean(options.hideBetsHistory),
      hide_places: Boolean(options.hidePlaces),
      no_view_cargo_price: Boolean(options.noViewCargoPrice),
      hide_points_address_and_contacts: Boolean(options.hidePoints),
      is_bidder: hasMyBet,
      is_favorite: false,
      is_last_bet_with_vat: hasMyBet ? true : null,
      red_bet_with_vat: false,
      red_bet_no_vat: false,
      send_deal_before_load: false,
      chat_id: null,
      price: {
        start: startPrice,
        start_no_vat: startPrice === null ? null : noVat(startPrice),
        current: currentPrice,
        current_no_vat: currentPrice === null ? null : noVat(currentPrice),
        available: availablePrice,
        available_no_vat: availablePrice === null ? null : noVat(availablePrice),
        min: options.aucType === 'Request' ? null : minPrice,
        min_no_vat: options.aucType === 'Request' || minPrice === null ? null : noVat(minPrice),
        max: options.aucType === 'Request' ? null : maxPrice,
        max_no_vat: options.aucType === 'Request' || maxPrice === null ? null : noVat(maxPrice),
        step: options.aucType === 'Request' ? null : step,
        step_no_vat: options.aucType === 'Request' ? null : noVat(step),
        price_per_km: pricePerKm,
      },
      your: {
        bet: hasMyBet,
        last_bet: myBet?.price_with_vat ?? null,
        last_bet_with_vat: myBet?.price_with_vat ?? null,
        win: myBet?.is_win ?? false,
      },
      settings: {
        prolong_after_bet: 10,
        winner_confirm: 1,
        winner_counter_mode: null,
        transmission_time_in: 24,
        coefficient: null,
      },
    },
    payment: {
      condition: 'По оригиналам накладных (ТН, ТТН, CMR)',
      condition_predefined: 'ПоОригиналамНакладных',
      form: paymentForm,
      delay: 30,
      delay_type: 'CalendarDays',
      currency_code: '643',
      prepay: null,
    },
    assembly: { num: null, date: null },
    routes: routePoints.map((point) => ({
      row_num: point.rowNum,
      op_type: point.opType,
      start_date: toLocalIso(point.date),
      end_date: toLocalIso(point.date + 9 * HOUR),
      comment: null,
      contractor: '',
      contractor_inn: '',
      location: {
        city_name: point.city.name,
        city_full_name: `${point.city.name}, Россия`,
        city_gc_id: point.city.gcId,
        loading_address: options.hidePoints ? '' : pick(ADDRESSES),
        lon: Math.round(rand() * 60 * 1000) / 1000 + 30,
        lat: Math.round(rand() * 15 * 1000) / 1000 + 45,
      },
      cargo: {
        name: cargoName,
        package_name: '',
        weight: weight.toFixed(3),
        volume: volume.toFixed(3),
        length: '0',
        width: '0',
        height: '0',
        oversized: false,
        package_amount: null,
      },
      contact: options.hidePoints
        ? { name: '', phone: '' }
        : { name: 'Логинова Мария', phone: '+79120000000' },
    })),
    admitted_organizations: [
      {
        id: CURRENT_USER.organizationId,
        inn: CURRENT_USER.organizationInn,
        is_main: true,
        name: CURRENT_USER.organizationName,
        full_name: `Общество с ограниченной ответственностью «${CURRENT_USER.organizationName.replace('ООО ', '')}»`,
        site: null,
        subscriber_id: CURRENT_USER.subscriberId,
        subscriber_code: CURRENT_USER.subscriberCode,
        subscriber_role: null,
        infobase_code: 'RU_Cargo_01',
        infobase_address: null,
        nalog_key: null,
        hide_me: false,
        current_vat_rate: '20',
      },
    ],
    hide_bets_history: Boolean(options.hideBetsHistory),
  }

  return { uuid, list, show, bets }
}

export function createSeedAuctions(): AuctionRecord[] {
  const records: AuctionRecord[] = []

  records.push(
    makeAuction({
      aucType: 'Down',
      status: 'Auction',
      myStatus: 'Losing',
      canSetBet: true,
      betsCount: 4,
      withMyBet: true,
      createdHoursAgo: 3,
    }),
    makeAuction({
      aucType: 'Up',
      status: 'Auction',
      myStatus: 'NotParticipating',
      canSetBet: true,
      betsCount: 2,
      createdHoursAgo: 5,
    }),
    makeAuction({
      aucType: 'Down',
      status: 'Auction',
      myStatus: 'Leading',
      canSetBet: true,
      betsCount: 3,
      withMyBet: true,
      createdHoursAgo: 7,
    }),
    makeAuction({
      aucType: 'FixPrice',
      status: 'Auction',
      myStatus: 'NotParticipating',
      canSetBet: true,
      betsCount: 0,
      createdHoursAgo: 9,
    }),
    makeAuction({
      aucType: 'Request',
      status: 'Auction',
      myStatus: 'NotParticipating',
      canSetBet: true,
      betsCount: 0,
      noStartPrice: true,
      createdHoursAgo: 11,
    }),
    makeAuction({
      aucType: 'Down',
      status: 'Auction',
      myStatus: 'NotParticipating',
      canSetBet: true,
      betsCount: 3,
      hideBetsHistory: true,
      createdHoursAgo: 13,
    }),
    makeAuction({
      aucType: 'Down',
      status: 'Planning',
      myStatus: 'NotParticipating',
      canSetBet: false,
      betsCount: 0,
      createdHoursAgo: 15,
    }),
    makeAuction({
      aucType: 'Up',
      status: 'Auction',
      myStatus: 'NotParticipating',
      canSetBet: true,
      betsCount: 2,
      hidePoints: true,
      createdHoursAgo: 17,
    }),
    makeAuction({
      aucType: 'Down',
      status: 'Auction',
      myStatus: 'NotParticipating',
      canSetBet: true,
      betsCount: 2,
      noViewCargoPrice: true,
      withCanceledBet: true,
      createdHoursAgo: 19,
    }),
    makeAuction({
      aucType: 'Down',
      status: 'Finished',
      myStatus: 'Winner',
      canSetBet: false,
      betsCount: 3,
      withMyBet: true,
      myBetIsWin: true,
      createdHoursAgo: 26,
    }),
    makeAuction({
      aucType: 'Down',
      status: 'Auction',
      myStatus: 'NotParticipating',
      canSetBet: true,
      betsCount: 3,
      hidePlaces: true,
      createdHoursAgo: 28,
    }),
    makeAuction({
      aucType: 'Down',
      status: 'Canceled',
      myStatus: 'NotParticipating',
      canSetBet: false,
      betsCount: 1,
      createdHoursAgo: 30,
    }),
  )

  const fillerStatuses: Array<{ status: AuctionStatus; canSetBet: boolean }> = [
    { status: 'Auction', canSetBet: true },
    { status: 'Auction', canSetBet: true },
    { status: 'DeterminateWinner', canSetBet: false },
    { status: 'WaitDeal', canSetBet: false },
    { status: 'InProgress', canSetBet: false },
    { status: 'Finished', canSetBet: false },
    { status: 'Stopped', canSetBet: false },
  ]

  for (let i = 0; i < 22; i += 1) {
    const filler = fillerStatuses[i % fillerStatuses.length]
    records.push(
      makeAuction({
        aucType: pick(['Request', 'Up', 'Down', 'FixPrice']),
        status: filler.status,
        myStatus: 'NotParticipating',
        canSetBet: filler.canSetBet,
        betsCount: randInt(0, 4),
        createdHoursAgo: 32 + i * 4,
      }),
    )
  }

  return records
}
