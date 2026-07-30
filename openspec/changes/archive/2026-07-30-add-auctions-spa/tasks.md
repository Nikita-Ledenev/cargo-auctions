# Tasks: add-auctions-spa

## 1. Каркас проекта

- [x] 1.1 Инициализировать Vite + React + TS в корне: package.json, vite.config.ts, tsconfig, eslint, index.html, alias `@ → src`
- [x] 1.2 Зафиксировать OpenAPI-контракт `openapi.auctions.v0.json` в корне репозитория
- [x] 1.3 Базовые стили: токены, reset, глобальные классы

## 2. Shared-слой

- [x] 2.1 Zod-контракты API (`shared/api/contracts`): enum'ы, AuctionListItem, AuctionDetail, Bet, ошибки, запросы
- [x] 2.2 Http-клиент с runtime-валидацией ответов и типизированным `ApiError` (422 → fieldErrors)
- [x] 2.3 Словарь городов (`shared/config/cities`)
- [x] 2.4 UI-кит: Button, Input, Select, Checkbox, Badge, Skeleton, EmptyState, ErrorState, Spinner
- [x] 2.5 Toast: zustand-store + viewport-компонент
- [x] 2.6 Форматтеры (`shared/lib/format`): деньги, даты, вес/объём, расстояние

## 3. MSW

- [x] 3.1 Seed-генератор с mulberry32 и edge cases по спеке api-mocks
- [x] 3.2 Хендлеры четырёх endpoint'ов: фильтрация, пагинация, 404, 403, 422, мутация состояния после ставки
- [x] 3.3 Подключение worker в entrypoint, `mockServiceWorker.js` в public

## 4. Entities

- [x] 4.1 `entities/auction`: ViewModel-мапперы, словари статусов/типов, queryOptions (list, detail), карточка аукциона
- [x] 4.2 `entities/bet`: маппер, queryOptions (bets), строка ставки

## 5. Features

- [x] 5.1 `features/auction-filters`: zod-схема search params с fallback, request builder, панель фильтров + мобильный drawer (zustand)
- [x] 5.2 `features/place-bet`: фабрика zod-схемы из ограничений DTO, mutation с инвалидацией, форма RHF

## 6. Pages и роутинг

- [x] 6.1 Дерево роутов: `/` → `/auctions`, `/auctions`, `/auctions/$auctionUuid` (+ children: index, bets, bet), preload intent, 404
- [x] 6.2 Страница списка: карточки, пагинация, skeleton/empty/error, фильтры, адаптив
- [x] 6.3 Деталка: блоки данных, ограничения DTO, вкладки, skeleton/error
- [x] 6.4 Вкладка ставок: таблица, участники, empty/hidden states
- [x] 6.5 Экран ставки: форма, hints по цене/шагу, 422, toast, redirect после успеха

## 7. Тесты и документация

- [x] 7.1 Vitest: search params parsing, request builder, мапперы, схема ставки
- [x] 7.2 Прогнать tsc, eslint, vitest, production build
- [x] 7.3 README: запуск, сценарии проверки, ограничения
- [x] 7.4 AI_USAGE.md
