/** Teklif ve fatura gibi kalemli belgelerin ortak hesabı. Tutarlar KDV hariç, TL. */
export interface DocumentLine<P extends string = string> {
  product: P
  description: string
  quantity: number
  unitPrice: number
}

export interface DocumentAmounts {
  lines: readonly Pick<DocumentLine, 'quantity' | 'unitPrice'>[]
  /** Yüzde, 0–100 */
  discount: number
}

export const VAT_RATE = 20

/** Kuruşa yuvarlar. */
export const toCents = (value: number) => Math.round(value * 100) / 100

export const lineTotal = ({ quantity, unitPrice }: DocumentAmounts['lines'][number]) =>
  toCents(quantity * unitPrice)

/** `net` indirimli ve KDV hariç, `total` ödenecek tutardır. */
export function documentTotals({ lines, discount: rate }: DocumentAmounts) {
  const gross = toCents(lines.reduce((sum, line) => sum + lineTotal(line), 0))
  const discount = toCents((gross * rate) / 100)
  const net = toCents(gross - discount)
  const vat = toCents((net * VAT_RATE) / 100)
  return { gross, discount, net, vat, total: toCents(net + vat) }
}
