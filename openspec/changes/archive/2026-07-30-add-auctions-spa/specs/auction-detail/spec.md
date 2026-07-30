# auction-detail

## ADDED Requirements

### Requirement: Загрузка детальной страницы
Страница `/auctions/{auctionUuid}` SHALL загружать данные через `GET /auctions/{auctionUuid}` (route loader + TanStack Query) и показывать skeleton/error состояния.

#### Scenario: Успешная загрузка
- **WHEN** пользователь открывает деталку
- **THEN** отображаются основные данные аукциона, организатор, маршрут, груз, оплата и параметры торгов

#### Scenario: Аукцион не найден
- **WHEN** сервер отвечает 404
- **THEN** отображается error state с возвратом к списку

### Requirement: Блоки данных деталки
Деталка SHALL показывать: организатора; контакты, если не скрыты; маршрут со всеми точками; груз и требования к ТС; условия оплаты; параметры торгов; текущую и доступную цену, min/max/step; состояние своей ставки.

#### Scenario: Контакты и адреса скрыты
- **WHEN** `hide_points_address_and_contacts = true`
- **THEN** адреса точек и контакты не отображаются, вместо них — пометка о скрытии

#### Scenario: Состояние своей ставки
- **WHEN** у пользователя есть ставка по аукциону
- **THEN** отображаются её цена и торговый статус (Leading/Losing/Winner и т.д.)

### Requirement: Ограничения из DTO
UI деталки SHALL подчиняться флагам `trading.can_set_bet`, `hide_bets_history`, `hide_points_address_and_contacts`, `no_view_cargo_price`.

#### Scenario: Ставка запрещена
- **WHEN** `trading.can_set_bet = false`
- **THEN** кнопка ставки отображается в disabled-состоянии, а прямой переход на `/bet` показывает объяснение вместо формы

#### Scenario: Цена груза скрыта
- **WHEN** `no_view_cargo_price = true`
- **THEN** ценовые поля торгов заменяются заглушкой
