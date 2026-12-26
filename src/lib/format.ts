import dayjs from 'dayjs'
import 'dayjs/locale/tr'
import { i18n } from '@/lib/i18n'
import type { Granularity } from '@/types/api'

export function formatCurrency(amount: number, currency = 'TRY'): string {
  const locale = currency === 'USD' ? 'en-US' : currency === 'EUR' ? 'de-DE' : 'tr-TR'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    // Kuruş varsa iki hane: 161,50 (161,5 değil)
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('tr-TR').format(value)
}

/** Seçili dilde yazar; şablonda çağrıldığında dil değişince kendiliğinden yenilenir. */
export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—'
  return dayjs(dateStr).locale(i18n.global.locale.value).format('DD MMM YYYY')
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return '—'
  return dayjs(dateStr).locale(i18n.global.locale.value).format('DD MMM YYYY HH:mm')
}

/** Mesaj listesi zamanı: bugünse saat, dünse "Dün", daha eskiyse gün ve ay. */
export function formatMessageTime(dateStr: string | null | undefined): string {
  if (!dateStr) return ''
  const date = dayjs(dateStr)
  if (date.isSame(dayjs(), 'day')) return date.format('HH:mm')
  if (date.isSame(dayjs().subtract(1, 'day'), 'day')) return i18n.global.t('common.yesterday')
  return formatDayMonth(dateStr)
}

export function formatDayMonth(dateStr: string): string {
  return dayjs(dateStr).locale(i18n.global.locale.value).format('D MMM')
}

export function formatDateShort(dateStr: string | null | undefined): string {
  if (!dateStr) return '—'
  return dayjs(dateStr).format('DD.MM.YYYY')
}

export function formatPercent(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`
}

/** 0–100 arası değeri tam yüzde olarak dilin yazımıyla verir: %42, 42%. */
export function formatShare(value: number): string {
  return new Intl.NumberFormat(i18n.global.locale.value, { style: 'percent' }).format(value / 100)
}

export function formatCompact(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(
    value,
  )
}

const BUCKET_FORMATS: Record<Granularity, Intl.DateTimeFormatOptions> = {
  hour: { hour: '2-digit', minute: '2-digit' },
  day: { day: 'numeric', month: 'short' },
  month: { month: 'short' },
}

/** Grafik ekseni etiketi. Tarihler yerel saatte yorumlanır. */
export function formatBucket(
  date: string,
  granularity: Granularity,
  locale: string,
  withYear = false,
): string {
  const options = { ...BUCKET_FORMATS[granularity], ...(withYear && { year: '2-digit' as const }) }
  return new Intl.DateTimeFormat(locale, options).format(dayjs(date).toDate())
}

export function initials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}
