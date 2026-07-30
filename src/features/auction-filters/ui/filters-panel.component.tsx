import { useEffect, useState } from 'react'
import type {
  AuctionStatus,
  AuctionType,
  TradingStatus,
} from '@/shared/api/contracts'
import { CITIES } from '@/shared/config/cities'
import { cn } from '@/shared/lib/cn'
import { AUCTION_STATUS_LABELS, AUCTION_TYPE_LABELS, TRADING_STATUS_LABELS } from '@/entities/auction'
import type { AuctionsFilters, AuctionsSearch } from '../model/search-schema'
import { useFiltersUiStore } from '../model/filters-ui-store'
import styles from './filters-panel.module.css'

type FilterAuctionType = Exclude<AuctionType, 'Unknown'>
type FilterAuctionStatus = Exclude<AuctionStatus, 'Unknown'>
type FilterTradingStatus = Exclude<TradingStatus, 'Unknown'>

const AUC_TYPES: FilterAuctionType[] = ['Request', 'Up', 'Down', 'FixPrice']
const AUCTION_STATUSES: FilterAuctionStatus[] = [
  'Planning',
  'Auction',
  'DeterminateWinner',
  'WaitDeal',
  'InProgress',
  'Finished',
  'Stopped',
  'Canceled',
]
const TRADING_STATUSES: FilterTradingStatus[] = [
  'NotParticipating',
  'Leading',
  'Losing',
  'OnPending',
  'Confirmed',
  'ChoosingWinner',
  'Winner',
  'Accepted',
]

interface FiltersDraft {
  cargo_num: string
  auc_type: FilterAuctionType[]
  statuses: FilterAuctionStatus[]
  status: FilterTradingStatus[]
  load_city: string
  unload_city: string
  load_date_from: string
  load_date_to: string
  is_available: boolean
  is_bidder: boolean
  price_from: string
  price_to: string
}

function fromSearch(search: AuctionsSearch): FiltersDraft {
  return {
    cargo_num: search.cargo_num ?? '',
    auc_type: search.auc_type ?? [],
    statuses: search.statuses ?? [],
    status: search.status ?? [],
    load_city: search.load_city ?? '',
    unload_city: search.unload_city ?? '',
    load_date_from: search.load_date_from ?? '',
    load_date_to: search.load_date_to ?? '',
    is_available: search.is_available ?? false,
    is_bidder: search.is_bidder ?? false,
    price_from: search.price_from !== undefined ? String(search.price_from) : '',
    price_to: search.price_to !== undefined ? String(search.price_to) : '',
  }
}

function parsePrice(value: string): number | undefined {
  const parsed = Number(value.replace(',', '.'))
  return value.trim() !== '' && Number.isFinite(parsed) && parsed > 0 ? parsed : undefined
}

function toFilters(draft: FiltersDraft): AuctionsFilters {
  return {
    cargo_num: draft.cargo_num.trim() || undefined,
    auc_type: draft.auc_type.length ? draft.auc_type : undefined,
    statuses: draft.statuses.length ? draft.statuses : undefined,
    status: draft.status.length ? draft.status : undefined,
    load_city: draft.load_city || undefined,
    unload_city: draft.unload_city || undefined,
    load_date_from: draft.load_date_from || undefined,
    load_date_to: draft.load_date_to || undefined,
    is_available: draft.is_available ? true : undefined,
    is_bidder: draft.is_bidder ? true : undefined,
    price_from: parsePrice(draft.price_from),
    price_to: parsePrice(draft.price_to),
  }
}

function toggleValue<T>(values: T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
}

interface CheckboxGroupProps<T extends string> {
  legend: string
  options: T[]
  labels: Record<T, string>
  selected: T[]
  onToggle: (value: T) => void
}

function CheckboxGroup<T extends string>({
  legend,
  options,
  labels,
  selected,
  onToggle,
}: CheckboxGroupProps<T>) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>{legend}</legend>
      <div className={styles.checkboxList}>
        {options.map((option) => (
          <label key={option} className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={() => onToggle(option)}
            />
            {labels[option]}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

interface CitySelectProps {
  label: string
  value: string
  onChange: (value: string) => void
}

function CitySelect({ label, value, onChange }: CitySelectProps) {
  return (
    <label className={styles.field}>
      <span className={styles.fieldLabel}>{label}</span>
      <select className="select" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Любой</option>
        {CITIES.map((city) => (
          <option key={city.gcId} value={city.name}>
            {city.name}
          </option>
        ))}
      </select>
    </label>
  )
}

interface FiltersPanelProps {
  search: AuctionsSearch
  onApply: (filters: AuctionsFilters) => void
}

export function FiltersPanel({ search, onApply }: FiltersPanelProps) {
  const [draft, setDraft] = useState<FiltersDraft>(() => fromSearch(search))
  const isMobileOpen = useFiltersUiStore((state) => state.isMobileOpen)
  const closeMobile = useFiltersUiStore((state) => state.closeMobile)

  useEffect(() => {
    setDraft(fromSearch(search))
  }, [search])

  const apply = () => {
    onApply(toFilters(draft))
    closeMobile()
  }

  const reset = () => {
    setDraft(fromSearch({}))
    onApply({})
    closeMobile()
  }

  return (
    <>
      <div
        className={cn(styles.backdrop, isMobileOpen && styles.backdropVisible)}
        onClick={closeMobile}
        aria-hidden
      />
      <aside className={cn(styles.panel, isMobileOpen && styles.panelOpen)}>
        <div className={styles.panelHeader}>
          <h2 className={styles.title}>Фильтры</h2>
          <button type="button" className={styles.closeButton} onClick={closeMobile} aria-label="Закрыть">
            ×
          </button>
        </div>

        <form
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault()
            apply()
          }}
        >
          <label className={styles.field}>
            <span className={styles.fieldLabel}>Номер заявки</span>
            <input
              className="input"
              type="text"
              placeholder="00000001059"
              value={draft.cargo_num}
              onChange={(event) => setDraft({ ...draft, cargo_num: event.target.value })}
            />
          </label>

          <CheckboxGroup
            legend="Тип аукциона"
            options={AUC_TYPES}
            labels={AUCTION_TYPE_LABELS}
            selected={draft.auc_type}
            onToggle={(value) => setDraft({ ...draft, auc_type: toggleValue(draft.auc_type, value) })}
          />

          <CheckboxGroup
            legend="Статус аукциона"
            options={AUCTION_STATUSES}
            labels={AUCTION_STATUS_LABELS}
            selected={draft.statuses}
            onToggle={(value) => setDraft({ ...draft, statuses: toggleValue(draft.statuses, value) })}
          />

          <CheckboxGroup
            legend="Мой торговый статус"
            options={TRADING_STATUSES}
            labels={TRADING_STATUS_LABELS}
            selected={draft.status}
            onToggle={(value) => setDraft({ ...draft, status: toggleValue(draft.status, value) })}
          />

          <CitySelect
            label="Город погрузки"
            value={draft.load_city}
            onChange={(value) => setDraft({ ...draft, load_city: value })}
          />
          <CitySelect
            label="Город выгрузки"
            value={draft.unload_city}
            onChange={(value) => setDraft({ ...draft, unload_city: value })}
          />

          <div className={styles.fieldRow}>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>Погрузка с</span>
              <input
                className="input"
                type="date"
                value={draft.load_date_from}
                onChange={(event) => setDraft({ ...draft, load_date_from: event.target.value })}
              />
            </label>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>по</span>
              <input
                className="input"
                type="date"
                value={draft.load_date_to}
                onChange={(event) => setDraft({ ...draft, load_date_to: event.target.value })}
              />
            </label>
          </div>

          <div className={styles.fieldRow}>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>Цена от, ₽</span>
              <input
                className="input"
                type="number"
                min="0"
                inputMode="numeric"
                value={draft.price_from}
                onChange={(event) => setDraft({ ...draft, price_from: event.target.value })}
              />
            </label>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>до, ₽</span>
              <input
                className="input"
                type="number"
                min="0"
                inputMode="numeric"
                value={draft.price_to}
                onChange={(event) => setDraft({ ...draft, price_to: event.target.value })}
              />
            </label>
          </div>

          <div className={styles.checkboxList}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={draft.is_available}
                onChange={(event) => setDraft({ ...draft, is_available: event.target.checked })}
              />
              Доступные для ставки
            </label>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={draft.is_bidder}
                onChange={(event) => setDraft({ ...draft, is_bidder: event.target.checked })}
              />
              С моим участием
            </label>
          </div>

          <div className={styles.actions}>
            <button type="submit" className="btn btn-primary">
              Применить
            </button>
            <button type="button" className="btn btn-secondary" onClick={reset}>
              Сбросить
            </button>
          </div>
        </form>
      </aside>
    </>
  )
}
