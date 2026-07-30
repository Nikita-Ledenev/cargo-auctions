# api-mocks

## ADDED Requirements

### Requirement: Соответствие OpenAPI-схеме
MSW-хендлеры SHALL реализовывать все четыре endpoint'а схемы (`POST /auctions/list`, `GET /auctions/{auctionUuid}`, `GET /auctions/{auctionUuid}/bets`, `POST /auctions/{auctionUuid}/bets`) со структурами запросов/ответов, enum-значениями, nullable-полями и ошибками из `openapi.auctions.v0.json`; каждый ответ SHALL проходить runtime-валидацию Zod-контрактами на клиенте.

#### Scenario: Ответ не соответствует контракту
- **WHEN** мок возвращает поле не по схеме
- **THEN** http-клиент бросает ошибку парсинга и это видно сразу в dev

#### Scenario: Неизвестный uuid
- **WHEN** запрошен аукцион с несуществующим uuid
- **THEN** мок отвечает 404 с телом ошибки по схеме

### Requirement: Стейтфул store
Моки SHALL держать in-memory store с детерминированным seed; `POST .../bets` SHALL обновлять текущую цену, цену за км, `user_trading_status`, `my_bet` и список ставок так, что последующие запросы list/detail/bets возвращают новое состояние.

#### Scenario: Ставка меняет состояние
- **WHEN** пользователь успешно ставит ставку
- **THEN** повторные запросы деталки и списка возвращают новую текущую цену и статус Leading, а в истории появляется новая ставка с признаком «моя»

#### Scenario: Серверная валидация
- **WHEN** в `POST .../bets` приходит цена вне min/max или не по шагу
- **THEN** мок отвечает 422 с ошибками полей в формате схемы

### Requirement: Edge cases в seed-данных
Seed SHALL содержать аукционы, покрывающие edge cases: `hide_bets_history = true`, `can_set_bet = false`, `hide_points_address_and_contacts = true`, `no_view_cargo_price = true`, аукцион без ставок, отменённые ставки с причиной, разные типы (Request/Up/Down/FixPrice) и статусы.

#### Scenario: Проверка edge cases руками
- **WHEN** проверяющий листает первую страницу списка
- **THEN** среди аукционов встречаются все перечисленные edge cases

### Requirement: Словарь городов
Фильтры городов SHALL использовать статический мок-словарь городов, общий для UI и генератора seed-данных.

#### Scenario: Единый словарь
- **WHEN** аукцион создаётся в seed
- **THEN** его города погрузки/выгрузки берутся из того же словаря, что и опции фильтров
