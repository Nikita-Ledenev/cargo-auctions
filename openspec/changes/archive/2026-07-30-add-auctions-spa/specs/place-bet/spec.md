# place-bet

## ADDED Requirements

### Requirement: Форма ставки по ссылке
Режим установки ставки SHALL открываться по прямой ссылке `/auctions/{auctionUuid}/bet` и быть доступным только при `trading.can_set_bet = true`.

#### Scenario: Переход по ссылке
- **WHEN** пользователь открывает `/auctions/{auctionUuid}/bet` при `can_set_bet = true`
- **THEN** отображается форма «Сделать ставку» с текущими параметрами торгов

#### Scenario: Ставка недоступна
- **WHEN** пользователь открывает `/bet` при `can_set_bet = false`
- **THEN** вместо формы отображается объяснение, почему ставка недоступна

### Requirement: Валидация формы
Форма SHALL использовать React Hook Form + Zod: цена обязательна и больше 0, учитываются `min`, `max`, `step` из detail DTO, если они заданы; SHALL показываться подсказка по доступной цене и шагу.

#### Scenario: Цена вне диапазона
- **WHEN** введённая цена меньше min или больше max
- **THEN** под полем отображается ошибка валидации, submit не выполняется

#### Scenario: Цена не кратна шагу
- **WHEN** введённая цена не выровнена по `step`
- **THEN** отображается ошибка с указанием шага

### Requirement: Mutation и синхронизация кеша
Submit SHALL вызывать `POST /auctions/{auctionUuid}/bets`; после успеха SHALL инвалидироваться list/detail/bets query; success/error SHALL показываться toast'ом.

#### Scenario: Успешная ставка
- **WHEN** сервер принял ставку
- **THEN** показывается success toast, инвалидируются запросы списка, деталки и ставок, пользователь видит обновлённую цену и статус Leading

#### Scenario: 422 validation error
- **WHEN** сервер отвечает 422 с ошибками полей
- **THEN** ошибки мапятся в поля формы через setError и показывается error toast

#### Scenario: Прочие ошибки
- **WHEN** сервер отвечает 403/404/500
- **THEN** показывается error toast с сообщением сервера
