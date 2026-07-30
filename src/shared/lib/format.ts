const moneyFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 })
const numberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 3 })

export function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—'
  return `${moneyFormat.format(value)} ₽`
}

export function formatNumber(value: number | null | undefined, unit?: string): string {
  if (value === null || value === undefined) return '—'
  const formatted = numberFormat.format(value)
  return unit ? `${formatted} ${unit}` : formatted
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('ru-RU')
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return `${date.toLocaleDateString('ru-RU')}, ${date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  })}`
}

export function plural(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}
