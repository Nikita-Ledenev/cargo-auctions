# Proposal: add-auctions-spa

## Why

Тестовое задание: нужен SPA для работы с грузовыми аукционами по OpenAPI-схеме `openapi.auctions.v0.json`. Приложение должно показать работу с обязательным стеком (React, TS, Vite, TanStack Router/Query, RHF+Zod, MSW, FSD, Zustand) и точное соблюдение API-контрактов: структуры запросов/ответов, enum-значения, nullable-поля, ошибки и edge cases.

## What Changes

- Поднимается новый frontend-проект (Vite + React 19 + TypeScript) в корне репозитория.
- Страница списка аукционов: загрузка через TanStack Query, пагинация, skeleton/empty/error states, prefetch детальной страницы по intent, фильтры с синхронизацией в URL search params и Zod-валидацией с безопасными fallback.
- Детальная страница аукциона: организатор, контакты (с учётом скрытия), маршрут со всеми точками, груз и требования к ТС, условия оплаты, параметры торгов, состояние своей ставки, ограничения из DTO (`can_set_bet`, `hide_bets_history`, `hide_points_address_and_contacts`, `no_view_cargo_price`).
- Вкладка ставок: список, участники, цены с/без НДС, рейтинг, победитель, отменённые ставки с причиной, empty state, состояние скрытой истории.
- Форма установки ставки (по отдельной ссылке): RHF + Zod, учёт min/max/step, обработка 422, инвалидация list/detail/bets, success/error toast.
- MSW-моки со стейтфул in-memory store: mutations реально меняют текущую цену, торговый статус пользователя и список ставок.
- Минимальные тесты чистой логики (Vitest): парсинг search params, request builder, ViewModel-мапперы, схема валидации ставки.
- README с запуском и сценариями проверки, AI_USAGE.md.

## Capabilities

### New Capabilities

- `auctions-list`: страница списка аукционов — загрузка, пагинация, фильтры в URL, состояния загрузки/пустоты/ошибки, prefetch деталки.
- `auction-detail`: детальная страница аукциона со всеми блоками данных и ограничениями из DTO.
- `bets-history`: вкладка истории ставок с участниками, рейтингом и состояниями скрытой/пустой истории.
- `place-bet`: бизнес-действие установки ставки — форма, валидация, mutation, инвалидация, toast.
- `api-mocks`: MSW-слой, строго соответствующий OpenAPI-схеме, со стейтфул-store и словарём городов.

### Modified Capabilities

Нет — существующих спек в проекте нет.

## Non-goals

- Реальный backend и авторизация: пользователь захардкожен как «текущий перевозчик» в MSW-store.
- Готовые UI-киты: интерфейс собирается на собственных компонентах и CSS-модулях.
- E2E-тесты и тесты компонентов: по ТЗ достаточно тестов чистой логики.
- Real-time обновления торгов (websocket/polling).

## Impact

- Новые файлы: конфигурация Vite/TS/ESLint/Vitest, дерево `src/` по FSD, `openapi.auctions.v0.json`, `public/mockServiceWorker.js`, README.md, AI_USAGE.md.
- Существующие Go-файлы в корне не затрагиваются (кандидаты на удаление перед публикацией репозитория).
- Новые npm-зависимости: react, react-dom, @tanstack/react-router, @tanstack/react-query, react-hook-form, @hookform/resolvers, zod, msw, zustand + dev-инструменты.
