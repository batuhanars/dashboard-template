import { i18n } from '@/lib/i18n'

// `0.450` binlik değildir: sıfırla başlayan gruplanmaz
const THOUSANDS = /^[1-9]\d{0,2}(\.\d{3})+$/
const PLAIN = /^\d{1,9}(\.\d{1,2})?$/

const isTurkish = () => i18n.global.locale.value === 'tr'
const swapMarks = (text: string) => text.replace(/[.,]/g, (mark) => (mark === '.' ? ',' : '.'))

/**
 * Elle yazılan tutarı sayıya çevirir: `1250`, `1.250`, `1.250,50`, `12,5`, `12.5`.
 * İngilizcede virgülle noktanın görevi değişir: `1,250.50`. Anlaşılmayan metinde null döner.
 */
export function parseDecimal(text: string): number | null {
  const compact = text.replace(/\s/g, '')
  const [whole = '', fraction, ...rest] = (isTurkish() ? compact : swapMarks(compact)).split(',')
  if (rest.length) return null
  // Virgül varsa ya da üçerli gruplanmışsa nokta binlik ayırıcıdır
  const digits = THOUSANDS.test(whole) ? whole.replaceAll('.', '') : whole
  if (fraction !== undefined && digits.includes('.')) return null
  const plain = fraction === undefined ? digits : `${digits}.${fraction}`
  return PLAIN.test(plain) ? Number(plain) : null
}

/** Düzenlenecek sayının kutudaki yazımı. */
export const decimalText = (value: number) =>
  isTurkish() ? String(value).replace('.', ',') : String(value)
