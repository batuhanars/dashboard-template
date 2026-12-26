import type { Tone } from '@/lib/tones'
import type { Product } from './deals'

export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'rejected'
/** Listede görünen durum: yanıtsız teklifin geçerliliği bitince "süresi doldu" olur. */
export const QUOTE_STATES = ['draft', 'sent', 'expired', 'accepted', 'rejected'] as const
export type QuoteState = (typeof QUOTE_STATES)[number]

export interface QuoteLine {
  product: Product
  description: string
  quantity: number
  /** KDV hariç, TL */
  unitPrice: number
}

/** Bütün tarihler `YYYY-MM-DD`. Şirket ve sorumlu, bağlı fırsattan gelir. */
export interface Quote {
  no: string
  dealId: string
  status: QuoteStatus
  createdAt: string
  sentAt: string | null
  /** Kabul ya da ret günü */
  decidedAt: string | null
  validUntil: string
  lines: QuoteLine[]
  /** Yüzde, 0–100 */
  discount: number
  note: string
}

export type QuoteDraft = Pick<Quote, 'dealId' | 'validUntil' | 'lines' | 'discount' | 'note'>

export const VAT_RATE = 20
export const VALID_DAYS = 15

export const quoteTone: Record<QuoteState, Tone> = {
  draft: 'neutral',
  sent: 'info',
  expired: 'warning',
  accepted: 'success',
  rejected: 'danger',
}

export const quoteState = ({ status, validUntil }: Quote, today: string): QuoteState =>
  status === 'sent' && validUntil < today ? 'expired' : status

const toCents = (value: number) => Math.round(value * 100) / 100

export const lineTotal = ({ quantity, unitPrice }: Pick<QuoteLine, 'quantity' | 'unitPrice'>) =>
  toCents(quantity * unitPrice)

/** `net` indirimli ve KDV hariç tutardır; fırsatın tutarıyla aynı şeyi anlatır. */
export function quoteTotals({ lines, discount: rate }: Pick<Quote, 'lines' | 'discount'>) {
  const gross = toCents(lines.reduce((sum, line) => sum + lineTotal(line), 0))
  const discount = toCents((gross * rate) / 100)
  const net = toCents(gross - discount)
  const vat = toCents((net * VAT_RATE) / 100)
  return { gross, discount, net, vat, total: toCents(net + vat) }
}
