import type { Tone } from '@/lib/tones'

export type TicketStatus = 'waiting' | 'answered' | 'closed'
export type TicketFilter = TicketStatus | 'all'
export type TicketCategory = 'billing' | 'technical' | 'account' | 'suggestion'

export interface TicketMessage {
  id: string
  author: 'customer' | 'team'
  body: string
  /** Örnek iletilerin çevrilebilir metni; verilirse `body` yerine gösterilir. */
  bodyKey?: string
  sentAt: string
}

export interface Ticket {
  id: string
  no: number
  subjectKey: string
  category: TicketCategory
  status: TicketStatus
  unread: boolean
  customer: { name: string; company: string; email: string; phone: string; since: string }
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
