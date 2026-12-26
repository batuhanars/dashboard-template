import type { DocumentLine } from '@/lib/documents'
import type { Tone } from '@/lib/tones'
import type { Product } from './deals'

export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'rejected'
/** Listede görünen durum: yanıtsız teklifin geçerliliği bitince "süresi doldu" olur. */
export const QUOTE_STATES = ['draft', 'sent', 'expired', 'accepted', 'rejected'] as const
export type QuoteState = (typeof QUOTE_STATES)[number]

export type QuoteLine = DocumentLine<Product>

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

/** `net` fırsatın tutarıyla aynı şeyi anlatır: indirimli ve KDV hariç. */
export { documentTotals as quoteTotals } from '@/lib/documents'
