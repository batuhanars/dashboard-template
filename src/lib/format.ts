import dayjs from 'dayjs'
import 'dayjs/locale/tr'
import { i18n } from '@/lib/i18n'
import type { Granularity } from '@/types/api'

/** Sayılar seçili dilin yazımıyla gösterilir: 1.644,5 ya da 1,644.5. */
const numberLocale = () => (i18n.global.locale.value === 'tr' ? 'tr-TR' : 'en-US')

export function formatCurrency(amount: number, currency = 'TRY'): string {
  return new Intl.NumberFormat(numberLocale(), {
    style: 'currency',
    currency,
    // İngilizcede "TRY" yerine "₺" yazılır
    currencyDisplay: 'narrowSymbol',
    // Kuruş varsa iki hane: 161,50 (161,5 değil)
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat(numberLocale()).format(value)
}

/** Ondalık hanesi sabit sayı: puan için 4,0 gibi. */
export function formatDecimal(value: number, digits = 1): string {
  return new Intl.NumberFormat(numberLocale(), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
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

/** 0–100 arası değeri yüzde olarak yazar: %2,4 ya da 2.4%. */
export function formatPercent(value: number, digits = 1): string {
  return new Intl.NumberFormat(numberLocale(), {
    style: 'percent',
    maximumFractionDigits: digits,
  }).format(value / 100)
}

/** İşaretli değişim: +%2,4 ya da +2.4%. */
export function formatChange(value: number): string {
  return new Intl.NumberFormat(numberLocale(), {
    style: 'percent',
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  }).format(value / 100)
}

/** 0–100 arası değeri tam yüzde olarak dilin yazımıyla verir: %42, 42%. */
export function formatShare(value: number): string {
  return new Intl.NumberFormat(numberLocale(), { style: 'percent' }).format(value / 100)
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
