import dayjs from 'dayjs'
import type { TicketMessage, TicketStatus } from '@/lib/tickets'
import type { Order, OrderStatus } from '../orders'
import type { SupportCategory, SupportTicket } from '../support'

const HOUR = 60
const DAY = 24 * HOUR
const FIRST_TICKET_NO = 501

interface Seed {
  id: string
  category: SupportCategory
  status: TicketStatus
  /** Talebin bağlanacağı siparişin durumu; o duruma ilk iletiden önce gelmiş olmalı. */
  order: OrderStatus
  /** Soru siparişle ilgili değilse yalnızca müşterisi alınır. */
  general?: boolean
  /** [gönderen, kaç dakika önce]; metin anahtarı sıradan üretilir. */
  lines: [TicketMessage['author'], number][]
}

/** Eskiden yeniye; numaralar bu sırayla verilir. */
const seeds: Seed[] = [
  {
    id: 'thanks',
    category: 'delivery',
    status: 'closed',
    order: 'delivered',
    lines: [
      ['customer', 9 * DAY],
      ['team', 9 * DAY - 3 * HOUR],
      ['customer', 8 * DAY],
    ],
  },
  {
    id: 'invoice',
    category: 'invoice',
    status: 'closed',
    order: 'delivered',
    lines: [
      ['customer', 6 * DAY],
      ['team', 6 * DAY - 2 * HOUR],
    ],
  },
  {
    id: 'return',
    category: 'return',
    status: 'waiting',
    order: 'delivered',
    lines: [
      ['customer', 3 * DAY],
      ['team', 3 * DAY - 4 * HOUR],
      ['customer', 2 * DAY],
      ['team', 2 * DAY - 3 * HOUR],
      ['customer', 5 * HOUR],
    ],
  },
  {
    id: 'damaged',
    category: 'return',
    status: 'answered',
    order: 'delivered',
    lines: [
      ['customer', DAY + 6 * HOUR],
      ['team', DAY + 2 * HOUR],
    ],
  },
  {
    id: 'restock',
    category: 'product',
    status: 'answered',
    order: 'delivered',
    general: true,
    lines: [
      ['customer', 22 * HOUR],
      ['team', 20 * HOUR],
    ],
  },
  {
    id: 'address',
    category: 'order',
    status: 'waiting',
    order: 'preparing',
    lines: [['customer', 70]],
  },
  {
    id: 'where',
    category: 'delivery',
    status: 'waiting',
    order: 'shipped',
    lines: [['customer', 25]],
  },
]

/** Her talep durumu uyan en yeni siparişe bağlanır; aynı müşteri iki kez seçilmez. */
export function createTickets(orders: readonly Order[], now = dayjs()): SupportTicket[] {
  const used = new Set<string>()
  return seeds.flatMap(({ order: status, general, lines, ...ticket }, seedIndex) => {
    const openedAt = now.subtract(lines[0]?.[1] ?? 0, 'minute').toISOString()
    const order = orders.find((item) => {
      const reachedAt = item.history[status]
      return (
        item.status === status &&
        reachedAt !== undefined &&
        reachedAt < openedAt &&
        !used.has(item.customer.id)
      )
    })
    if (!order) return []
    used.add(order.customer.id)

    const key = `ecommerce.support.sample.${ticket.id}`
    const params = { no: order.no, name: order.customer.name.split(' ')[0] ?? '' }
    return {
      ...ticket,
      no: FIRST_TICKET_NO + seedIndex,
      subject: '',
      subjectSample: { key: `${key}.subject`, params },
      unread: ticket.status === 'waiting',
      customer: order.customer,
      orderNo: general ? undefined : order.no,
      messages: lines.map(([author, minutesAgo], i) => ({
        id: `${ticket.id}-${i + 1}`,
        author,
        body: '',
        sample: { key: `${key}.m${i + 1}`, params },
        sentAt: now.subtract(minutesAgo, 'minute').toISOString(),
      })),
    }
  })
}
