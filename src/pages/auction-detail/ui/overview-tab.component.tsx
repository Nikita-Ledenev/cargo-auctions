import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'
import { formatDateTime, formatMoney, formatNumber } from '@/shared/lib/format'
import {
  auctionDetailQuery,
  BID_MEASUREMENT_LABELS,
  toAuctionDetailVm,
  TRADING_STATUS_LABELS,
  type AuctionDetailVm,
} from '@/entities/auction'
import styles from './overview-tab.module.css'

const routeApi = getRouteApi('/auctions/$auctionUuid')

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.row}>
      <dt className={styles.rowLabel}>{label}</dt>
      <dd className={styles.rowValue}>{value}</dd>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={`card ${styles.section}`}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  )
}

function RouteSection({ detail }: { detail: AuctionDetailVm }) {
  return (
    <Section title="Маршрут">
      {detail.flags.hidePointsAddressAndContacts && (
        <p className={styles.notice}>Адреса точек и контакты скрыты организатором</p>
      )}
      <ol className={styles.route}>
        {detail.routePoints.map((point) => (
          <li key={point.rowNum} className={styles.routePoint}>
            <span className={styles.routeMarker} data-loading={point.isLoading} aria-hidden />
            <div>
              <p className={styles.routeCity}>
                {point.isLoading ? 'Погрузка' : 'Выгрузка'} · {point.city}
              </p>
              {point.address && <p className={styles.routeDetail}>{point.address}</p>}
              <p className={styles.routeDetail}>
                {formatDateTime(point.dateFrom)} — {formatDateTime(point.dateTo)}
              </p>
              {point.contactName && (
                <p className={styles.routeDetail}>
                  {point.contactName}
                  {point.contactPhone && `, ${point.contactPhone}`}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}

export function OverviewTab() {
  const { auctionUuid } = routeApi.useParams()
  const { data } = useSuspenseQuery(auctionDetailQuery(auctionUuid))
  const detail = toAuctionDetailVm(data)

  const measurement = BID_MEASUREMENT_LABELS[detail.trading.bidMeasurementType]

  return (
    <div className={styles.grid}>
      <Section title="Организатор">
        <dl className={styles.rows}>
          <Row label="Организация" value={detail.organizer.name} />
          <Row label="ИНН / КПП" value={`${detail.organizer.inn} / ${detail.organizer.kpp}`} />
        </dl>
        {detail.flags.hidePointsAddressAndContacts ? (
          <p className={styles.notice}>Контакты скрыты организатором</p>
        ) : detail.contacts.length > 0 ? (
          <dl className={styles.rows}>
            {detail.contacts.map((contact, index) => (
              <Row
                key={index}
                label="Контакт"
                value={[contact.name, contact.phone, contact.email].filter(Boolean).join(', ')}
              />
            ))}
          </dl>
        ) : (
          <p className={styles.notice}>Контакты не указаны</p>
        )}
      </Section>

      <RouteSection detail={detail} />

      <Section title="Груз и требования к ТС">
        <dl className={styles.rows}>
          <Row label="Наименование" value={detail.cargo.name || '—'} />
          <Row
            label="Цена груза"
            value={
              detail.flags.noViewCargoPrice
                ? 'Скрыта организатором'
                : formatMoney(Number(detail.cargo.price) || null)
            }
          />
          <Row label="Расстояние" value={formatNumber(detail.cargo.distance, 'км')} />
          <Row label="Тип кузова" value={detail.cargo.bodyType} />
          <Row label="Машин" value={String(detail.cargo.truckCount)} />
          {detail.cargo.tempFrom !== null && (
            <Row
              label="Темп. режим"
              value={`${detail.cargo.tempFrom}…${detail.cargo.tempTo ?? detail.cargo.tempFrom} °C`}
            />
          )}
          {detail.cargo.car && (
            <Row
              label="Требования к ТС"
              value={`${detail.cargo.car.type}, до ${formatNumber(detail.cargo.car.weight, 'т')}, ${formatNumber(detail.cargo.car.volume, 'м³')}`}
            />
          )}
        </dl>
      </Section>

      <Section title="Условия оплаты">
        <dl className={styles.rows}>
          <Row label="Форма" value={detail.payment.form} />
          {detail.payment.condition && <Row label="Условие" value={detail.payment.condition} />}
          {detail.payment.delay !== null && (
            <Row
              label="Отсрочка"
              value={`${detail.payment.delay} ${detail.payment.delayType ?? 'дней'}`}
            />
          )}
          {detail.payment.prepay && <Row label="Предоплата" value={`${detail.payment.prepay} ₽`} />}
        </dl>
      </Section>

      <Section title="Параметры торгов">
        <dl className={styles.rows}>
          <Row
            label="Текущая цена"
            value={
              detail.trading.currentPrice !== null
                ? `${formatMoney(detail.trading.currentPrice)}${measurement ? ` ${measurement}` : ''}`
                : 'Не указана'
            }
          />
          <Row label="Без НДС" value={formatMoney(detail.trading.currentPriceNoVat)} />
          <Row label="Доступная цена" value={formatMoney(detail.trading.availablePrice)} />
          <Row
            label="Диапазон (min–max)"
            value={`${formatMoney(detail.trading.minPrice)} — ${formatMoney(detail.trading.maxPrice)}`}
          />
          <Row label="Шаг ставки" value={formatMoney(detail.trading.step)} />
          <Row label="Цена за км" value={formatMoney(detail.trading.pricePerKm)} />
          {detail.trading.prolongAfterBet !== null && (
            <Row label="Продление после ставки" value={`${detail.trading.prolongAfterBet} мин`} />
          )}
        </dl>
      </Section>

      <Section title="Моя ставка">
        {detail.my.hasBet ? (
          <dl className={styles.rows}>
            <Row label="Последняя ставка" value={formatMoney(detail.my.lastBet)} />
            <Row label="Статус" value={TRADING_STATUS_LABELS[detail.userStatus]} />
            {detail.my.isWin && <Row label="Результат" value="Ставка победила" />}
          </dl>
        ) : (
          <p className={styles.notice}>Вы ещё не делали ставку в этом аукционе</p>
        )}
        {detail.flags.canSetBet ? (
          <Link
            to="/auctions/$auctionUuid/bet"
            params={{ auctionUuid: detail.uuid }}
            className="btn btn-primary"
          >
            {detail.my.hasBet ? 'Изменить ставку' : 'Сделать ставку'}
          </Link>
        ) : (
          <p className={styles.notice}>Ставки в этом аукционе сейчас недоступны</p>
        )}
      </Section>
    </div>
  )
}
