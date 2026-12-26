const THOUSANDS = /^\d{1,3}(\.\d{3})+$/
const PLAIN = /^\d{1,9}(\.\d{1,2})?$/

/**
 * Elle yazılan tutarı sayıya çevirir: `1250`, `1.250`, `1.250,50`, `12,5`, `12.5`.
 * Anlaşılmayan metinde null döner.
 */
export function parseDecimal(text: string): number | null {
  const [whole = '', fraction, ...rest] = text.replace(/\s/g, '').split(',')
  if (rest.length) return null
  // Virgül varsa ya da üçerli gruplanmışsa nokta binlik ayırıcıdır
  const digits = THOUSANDS.test(whole) ? whole.replaceAll('.', '') : whole
  if (fraction !== undefined && digits.includes('.')) return null
  const plain = fraction === undefined ? digits : `${digits}.${fraction}`
  return PLAIN.test(plain) ? Number(plain) : null
}

/** Düzenlenecek sayının kutudaki yazımı. */
export const decimalText = (value: number) => String(value).replace('.', ',')
