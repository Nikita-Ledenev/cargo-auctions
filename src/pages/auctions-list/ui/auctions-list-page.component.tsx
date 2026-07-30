import { useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { plural } from '@/shared/lib/format'
import { EmptyState, ErrorState } from '@/shared/ui'
import { AuctionCard, auctionListQuery, toAuctionCardVm } from '@/entities/auction'
import {
  buildAuctionListRequest,
  countActiveFilters,
  FiltersPanel,
  useFiltersUiStore,
  type AuctionsFilters,
} from '@/features/auction-filters'
import { cn } from '@/shared/lib/cn'
import { Pagination } from './pagination.component'
import styles from './auctions-list-page.module.css'

const routeApi = getRouteApi('/auctions')

function AuctionCardSkeleton() {
  return (
    <div className={`card ${styles.skeletonCard}`}>
      <div className="skeleton" style={{ width: '40%', height: 18 }} />
      <div className="skeleton" style={{ width: '70%', height: 32 }} />
      <div className="skeleton" style={{ width: '55%', height: 14 }} />
      <div className="skeleton" style={{ width: '100%', height: 40 }} />
    </div>
  )
}

export function AuctionsListPage() {
  const search = routeApi.useSearch()
  const navigate = routeApi.useNavigate()
  const openMobileFilters = useFiltersUiStore((state) => state.openMobile)

  const { data, isPending, isError, error, refetch, isPlaceholderData } = useQuery(
    auctionListQuery(buildAuctionListRequest(search)),
  )

  const applyFilters = (filters: AuctionsFilters) => {
    void navigate({ search: { ...filters, page: undefined } })
  }

  const setPage = (page: number) => {
    void navigate({ search: (prev) => ({ ...prev, page: page === 1 ? undefined : page }) })
  }

  const activeFiltersCount = countActiveFilters(search)

  return (
    <div className={styles.layout}>
      <FiltersPanel search={search} onApply={applyFilters} />

      <main className={styles.content}>
        <header className={styles.toolbar}>
          <div>
            <h1 className={styles.title}>Аукционы</h1>
            {data && (
              <p className={styles.total}>
                {data.meta.total}{' '}
                {plural(data.meta.total, 'аукцион', 'аукциона', 'аукционов')}
              </p>
            )}
          </div>
          <button type="button" className={`btn btn-secondary ${styles.filtersButton}`} onClick={openMobileFilters}>
            Фильтры{activeFiltersCount > 0 && ` · ${activeFiltersCount}`}
          </button>
        </header>

        {isPending && (
          <div className={styles.list}>
            {Array.from({ length: 4 }, (_, index) => (
              <AuctionCardSkeleton key={index} />
            ))}
          </div>
        )}

        {isError && (
          <ErrorState
            title="Не удалось загрузить аукционы"
            description={error instanceof Error ? error.message : undefined}
            action={
              <button type="button" className="btn btn-primary" onClick={() => refetch()}>
                Повторить
              </button>
            }
          />
        )}

        {data && data.data.length === 0 && (
          <EmptyState
            title="Ничего не найдено"
            description="Попробуйте смягчить условия поиска или сбросить фильтры."
            action={
              <button type="button" className="btn btn-secondary" onClick={() => applyFilters({})}>
                Сбросить фильтры
              </button>
            }
          />
        )}

        {data && data.data.length > 0 && (
          <>
            <div className={cn(styles.list, isPlaceholderData && styles.listStale)}>
              {data.data.map((item) => (
                <AuctionCard key={item.main.order_uid} auction={toAuctionCardVm(item)} />
              ))}
            </div>
            <Pagination meta={data.meta} onPageChange={setPage} />
          </>
        )}
      </main>
    </div>
  )
}
