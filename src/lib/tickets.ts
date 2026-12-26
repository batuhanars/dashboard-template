import type { Tone } from '@/lib/tones'

export type TicketStatus = 'waiting' | 'answered' | 'closed'
export type TicketFilter = TicketStatus | 'all'

/** Çevrilebilir örnek metin; `key` verilirse yazılı metnin yerine gösterilir. */
export interface SampleText {
  key: string
  params?: Record<string, string | number>
}

export interface TicketMessage {
  id: string
  author: 'customer' | 'team'
  body: string
  sample?: SampleText
  sentAt: string
}

/** Gelen kutusunun ihtiyaç duyduğu alanlar; sayfalar kendi alanlarını ekleyerek genişletir. */
export interface Ticket {
  id: string
  no: number
  subject: string
  subjectSample?: SampleText
  status: TicketStatus
  unread: boolean
  customer: { name: string }
  messages: TicketMessage[]
}

export const TICKET_FILTERS: TicketFilter[] = ['waiting', 'answered', 'closed', 'all']

export const ticketTone: Record<TicketStatus, Tone> = {
  waiting: 'warning',
  answered: 'info',
  closed: 'neutral',
}

/** Bundan uzun yazışmada ilk ve son dışındaki iletiler tek satıra katlanır. */
const UNFOLDED_MAX = 3

export function foldedByDefault(messages: readonly TicketMessage[]): Set<string> {
  if (messages.length <= UNFOLDED_MAX) return new Set()
  return new Set(messages.slice(1, -1).map(({ id }) => id))
}
