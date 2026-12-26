import { i18n } from '@/lib/i18n'

/** Saniyeyi 2:05 biçiminde yazar. */
export function formatDuration(seconds: number): string {
  const total = Math.round(seconds)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

/** Yüzdeyi bir ondalıkla, dilin yazımıyla verir: %2,4 */
export function formatRate(value: number): string {
  return new Intl.NumberFormat(i18n.global.locale.value, {
    style: 'percent',
    maximumFractionDigits: 1,
  }).format(value / 100)
}
