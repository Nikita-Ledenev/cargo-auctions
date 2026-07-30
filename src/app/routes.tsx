import { createRootRoute, createRoute, createRouter, redirect } from '@tanstack/react-router'
import { EmptyState } from '@/shared/ui'
import { auctionDetailQuery } from '@/entities/auction'
import { auctionsSearchSchema } from '@/features/auction-filters'
import { AuctionsListPage } from '@/pages/auctions-list'
import {
  AuctionDetailPage,
  AuctionDetailSkeleton,
  BetsTab,
  OverviewTab,
  PlaceBetTab,
} from '@/pages/auction-detail'
import { queryClient } from './query-client'
import { RootLayout } from './ui/root-layout.component'
import { RouteError } from './ui/route-error.component'

const rootRoute = createRootRoute({
  component: RootLayout,
  notFoundComponent: () => (
    <EmptyState title="Страница не найдена" description="Такого адреса не существует." />
  ),
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/auctions' })
  },
})

const auctionsListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auctions',
  validateSearch: auctionsSearchSchema,
  component: AuctionsListPage,
})

const auctionDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auctions/$auctionUuid',
  loader: ({ params }) => queryClient.ensureQueryData(auctionDetailQuery(params.auctionUuid)),
  component: AuctionDetailPage,
  pendingComponent: AuctionDetailSkeleton,
  errorComponent: RouteError,
})

const overviewRoute = createRoute({
  getParentRoute: () => auctionDetailRoute,
  path: '/',
  component: OverviewTab,
})

const betsRoute = createRoute({
  getParentRoute: () => auctionDetailRoute,
  path: 'bets',
  component: BetsTab,
})

const placeBetRoute = createRoute({
  getParentRoute: () => auctionDetailRoute,
  path: 'bet',
  component: PlaceBetTab,
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  auctionsListRoute,
  auctionDetailRoute.addChildren([overviewRoute, betsRoute, placeBetRoute]),
])

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
