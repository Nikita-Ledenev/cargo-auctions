# Design: add-auctions-spa

## Context

Backend отсутствует, источник правды — OpenAPI-схема `openapi.auctions.v0.json` (лежит в корне репозитория). Все четыре endpoint'а реализуются MSW-моками, которые обязаны вести себя как настоящий сервер: хранить состояние и менять его после mutations. Стек зафиксирован ТЗ, свободные зоны: визуальный слой, структура моков, способ синхронизации фильтров.

## Goals / Non-Goals

**Goals:**

- Точное соблюдение контрактов схемы: runtime-валидация ответов через Zod-схемы, повторяющие OpenAPI-модели.
- Один источник типов: контракты в `shared/api/contracts`, всё остальное — производные (`z.infer`).
- Стейтфул MSW: ставка меняет текущую цену, `user_trading_status` и историю ставок для всех последующих запросов.
- Проверяемость: детерминированный seed моков, сценарии с разными флагами ограничений в данных.

**Non-Goals:**

- Backend, авторизация, real-time, UI-киты, e2e (см. Non-goals в proposal).

## Decisions

1. **TanStack Router code-based, а не file-based.** Роутов пять, codegen-плагин не окупается; явное дерево в `app/routes.tsx` проще ревьюить, а `validateSearch` принимает Zod-схему напрямую (Standard Schema), адаптер не нужен.
2. **Фильтры — в URL search params, не в localStorage.** URL шарится и переживает перезагрузку, это соответствует «режим по ссылке» из ТЗ. Zod-схема с `.catch()` на каждом поле даёт безопасные fallback при мусоре в адресной строке.
3. **FSD без слоя widgets.** Приложение маленькое, страницы собирают features/entities напрямую: `pages` (auctions-list, auction-detail), `features` (auction-filters, place-bet), `entities` (auction, bet), `shared` (api, ui, lib, config). Меньше слоёв — меньше индирекции.
4. **Контракты API как Zod-схемы + parse ответов в http-клиенте.** Вместо кодогенерации из OpenAPI — рукописные Zod-схемы, зеркалящие JSON-схему (enum, nullable). `request()` валидирует каждый ответ, расхождение мока и контракта падает сразу в dev.
5. **Ставки и режим ставки — child-роуты деталки.** `/auctions/$auctionUuid` (обзор), `/auctions/$auctionUuid/bets`, `/auctions/$auctionUuid/bet` — форма ставки открывается по прямой ссылке, как требует ТЗ.
6. **Prefetch через route loader + `preload: 'intent'`.** Loader деталки делает `queryClient.ensureQueryData`, роутер сам префетчит по hover/focus. Дополнительный код на карточке не нужен.
7. **Zustand — только для UI-state**: тосты и открытие панели фильтров на мобиле. Серверный кеш целиком в TanStack Query, дублирования нет.
8. **MSW-store — модуль с in-memory Map + seeded PRNG (mulberry32).** Данные детерминированы между перезапусками, в seed заложены edge cases: скрытая история ставок, запрет ставки, скрытые контакты/адреса, скрытая цена груза, отменённые ставки, аукцион без ставок.
9. **Валидация ставки двухуровневая.** Zod-схема формы строится фабрикой из ограничений detail DTO (`min`, `max`, `step`); сервер (MSW) дублирует проверку и возвращает 422 в формате схемы — ошибки полей мапятся в `setError`, проверяется независимо от клиентской схемы.
10. **422 и прочие ошибки — типизированный `ApiError`** с `status`, `code`, `fieldErrors`; toast-слой показывает human-readable сообщение.

## Risks / Trade-offs

- [Рукописные Zod-контракты могут разойтись со схемой] → runtime-parse всех ответов + тесты мапперов; схема и контракты лежат рядом, ревью diff'ом.
- [React 19 + свежие мажоры TanStack] → фиксация версий в package-lock, проверка `tsc`+`vitest`+`build` перед сдачей.
- [MSW-store живёт в памяти вкладки] → перезагрузка сбрасывает состояние; это осознанно, детерминированный seed делает проверку воспроизводимой.
- [Собственный UI вместо кита] → больше CSS-работы; компенсируется маленьким набором компонентов (button, input, select, badge, skeleton, toast).

## Замечания по реальной схеме

Оригинал `openapi.auctions.v0.json` получен и лежит в корне репозитория. Ключевые факты, влияющие на реализацию:

- Идентификатор аукциона для роутов — `main.order_uid` (в list DTO нет отдельного uuid).
- `AuctionListItem` — композит `main / organizer / route / cargo / trading / payment`; цена (`trading.price`) и своя ставка (`trading.your`) nullable.
- Шага ставки в list DTO нет — на карточке списка шаг не показываем, он есть только в деталке (`trading.price.step`).
- Фильтр `status` — торговый статус пользователя (массив строк `TradingStatus`), `statuses` — статусы аукциона числами (Planning=1 … Canceled=8); в URL храним строковые значения, в request builder мапим в числа.
- Даты фильтров — ISO 8601 строго со смещением (pattern в схеме), request builder приводит `YYYY-MM-DD` к `T00:00:00+03:00` / `T23:59:59+03:00`.
- Ошибки — `application/problem+json`: `ProblemDetail` (404 и др.) и `ValidationProblem` c `errors: [{field, message, code}]` (422).
- Ответ `POST /auctions/{auctionUuid}/bets` схемой не описан («проксируется от upstream») — клиент не валидирует тело, полагается на инвалидацию запросов.
- Количества участников в `BetListResponse` нет — считаем уникальных `subscriber_id` по ставкам.
- `hide_bets_history` в show DTO присутствует и на верхнем уровне, и в `trading` — мок держит их согласованными, UI читает из `trading`.
- У ставки признак отмены — `is_rejected`, причина — `cancel_reason` (пустая строка, если не отменена); у `GET /bets` есть query-параметр `all` для включения отменённых.
