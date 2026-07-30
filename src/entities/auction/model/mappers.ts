import type {
  AuctionListItem,
  AuctionShowResponse,
  AuctionStatus,
  AuctionType,
  BidMeasurementType,
  TradingStatus,
} from '@/shared/api/contracts'

export type AuctionCardAction = 'place' | 'change' | 'viewBets' | 'unavailable'

export interface AuctionCardVm {
  uuid: string
  cargoNum: string
  aucType: AuctionType
  status: AuctionStatus
  userStatus: TradingStatus
  organizerName: string
  loadCity: string
  loadDate: string
  unloadCity: string
  unloadDate: string
  cargoName: string
  weight: number
  volume: number
  bodyType: string
  currentPrice: number | null
  currentPriceNoVat: number | null
  pricePerKm: number | null
  hasMyBet: boolean
  myLastBet: number | null
  action: AuctionCardAction
}

export function resolveCardAction(item: AuctionListItem): AuctionCardAction {
  const hasMyBet = item.trading.your?.bet ?? false
  if (item.trading.can_set_bet) {
    return hasMyBet ? 'change' : 'place'
  }
  if (item.trading.status === 'Planning') {
    return 'unavailable'
  }
  return 'viewBets'
}

export function toAuctionCardVm(item: AuctionListItem): AuctionCardVm {
  return {
    uuid: item.main.order_uid,
    cargoNum: item.main.cargo_num,
    aucType: item.main.auc_type,
    status: item.trading.status,
    userStatus: item.trading.status_mobile,
    organizerName: item.organizer.is_hide_organization ? '' : item.organizer.organization_name,
    loadCity: item.route.load.city,
    loadDate: item.route.load.date,
    unloadCity: item.route.unload.city,
    unloadDate: item.route.unload.date,
    cargoName: item.cargo.name,
    weight: item.cargo.weight,
    volume: item.cargo.volume,
    bodyType: item.cargo.body_type,
    currentPrice: item.trading.price?.current ?? null,
    currentPriceNoVat: item.trading.price?.current_no_vat ?? null,
    pricePerKm: item.main.price_per_km,
    hasMyBet: item.trading.your?.bet ?? false,
    myLastBet: item.trading.your?.last_bet ?? null,
    action: resolveCardAction(item),
  }
}

export interface AuctionRoutePointVm {
  rowNum: number
  isLoading: boolean
  city: string
  address: string | null
  dateFrom: string
  dateTo: string
  contactName: string | null
  contactPhone: string | null
  cargoName: string
  weight: string
  volume: string
}

export interface BetConstraints {
  min: number | null
  max: number | null
  step: number | null
  available: number | null
  current: number | null
}

export interface AuctionDetailVm {
  uuid: string
  cargoNum: string
  createdAt: string
  aucType: AuctionType
  status: AuctionStatus
  userStatus: TradingStatus
  organizer: {
    name: string
    inn: string
    kpp: string
  }
  contacts: Array<{ name: string | null; phone: string | null; email: string | null }>
  routePoints: AuctionRoutePointVm[]
  cargo: {
    name: string
    price: string | null
    distance: number | null
    bodyType: string
    truckCount: number
    tempFrom: number | null
    tempTo: number | null
    car: {
      type: string
      weight: number | null
      volume: number | null
      length: number | null
      width: number | null
      height: number | null
    } | null
  }
  payment: {
    form: string
    condition: string | null
    delay: number | null
    delayType: string | null
    prepay: string | null
  }
  trading: {
    startTime: string
    stopTime: string
    bidMeasurementType: BidMeasurementType
    startPrice: number | null
    currentPrice: number | null
    currentPriceNoVat: number | null
    availablePrice: number | null
    minPrice: number | null
    maxPrice: number | null
    step: number | null
    pricePerKm: number
    prolongAfterBet: number | null
  }
  my: {
    hasBet: boolean
    lastBet: number | null
    isWin: boolean
  }
  flags: {
    canSetBet: boolean
    hideBetsHistory: boolean
    hidePlaces: boolean
    hidePointsAddressAndContacts: boolean
    noViewCargoPrice: boolean
  }
  betConstraints: BetConstraints
}

const DELAY_TYPE_LABELS: Record<string, string> = {
  CalendarDays: 'календарных дней',
  WorkDays: 'рабочих дней',
}

export function toAuctionDetailVm(show: AuctionShowResponse): AuctionDetailVm {
  const trading = show.trading
  const hidePoints = trading.hide_points_address_and_contacts
  const firstRouteCargo = show.routes[0]?.cargo

  return {
    uuid: show.main.order_uid,
    cargoNum: show.main.cargo_num,
    createdAt: show.main.created_at,
    aucType: show.main.auc_type,
    status: trading.status,
    userStatus: trading.status_mobile,
    organizer: {
      name: show.organizer.organization_name,
      inn: show.organizer.organization_inn,
      kpp: show.organizer.organization_kpp,
    },
    contacts: hidePoints
      ? []
      : show.contacts.map((contact) => ({
          name: contact.name,
          phone: contact.phone ?? contact.work_phone,
          email: contact.email,
        })),
    routePoints: show.routes.map((point) => ({
      rowNum: point.row_num,
      isLoading: point.op_type === 'Loading',
      city: point.location.city_full_name || point.location.city_name,
      address: hidePoints ? null : point.location.loading_address || null,
      dateFrom: point.start_date,
      dateTo: point.end_date,
      contactName: hidePoints ? null : point.contact.name || null,
      contactPhone: hidePoints ? null : point.contact.phone || null,
      cargoName: point.cargo.name,
      weight: point.cargo.weight,
      volume: point.cargo.volume,
    })),
    cargo: {
      name: firstRouteCargo?.name ?? '',
      price: trading.no_view_cargo_price ? null : show.cargo.price,
      distance: show.cargo.distance,
      bodyType: show.cargo.body_type,
      truckCount: show.cargo.truck_count,
      tempFrom: show.cargo.temp_from,
      tempTo: show.cargo.temp_to,
      car: show.cargo.car,
    },
    payment: {
      form: show.payment.form,
      condition: show.payment.condition,
      delay: show.payment.delay,
      delayType: show.payment.delay_type ? (DELAY_TYPE_LABELS[show.payment.delay_type] ?? null) : null,
      prepay: show.payment.prepay,
    },
    trading: {
      startTime: trading.start_time,
      stopTime: trading.stop_time,
      bidMeasurementType: trading.bid_measurement_type,
      startPrice: trading.price.start,
      currentPrice: trading.price.current,
      currentPriceNoVat: trading.price.current_no_vat,
      availablePrice: trading.price.available,
      minPrice: trading.price.min,
      maxPrice: trading.price.max,
      step: trading.price.step,
      pricePerKm: trading.price.price_per_km,
      prolongAfterBet: trading.settings.prolong_after_bet,
    },
    my: {
      hasBet: trading.your.bet,
      lastBet: trading.your.last_bet,
      isWin: trading.your.win,
    },
    flags: {
      canSetBet: trading.can_set_bet,
      hideBetsHistory: trading.hide_bets_history,
      hidePlaces: trading.hide_places,
      hidePointsAddressAndContacts: hidePoints,
      noViewCargoPrice: trading.no_view_cargo_price,
    },
    betConstraints: {
      min: trading.price.min,
      max: trading.price.max,
      step: trading.price.step,
      available: trading.price.available,
      current: trading.price.current,
    },
  }
}
