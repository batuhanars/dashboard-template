import type { Ticket } from '@/lib/tickets'
import type { Customer } from './orders'

export type SupportCategory = 'order' | 'delivery' | 'return' | 'invoice' | 'product'

export interface SupportTicket extends Ticket {
  category: SupportCategory
  customer: Customer
  /** Siparişle ilgisi olmayan sorularda boştur. */
  orderNo?: number
}
