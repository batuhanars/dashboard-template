import dayjs from 'dayjs'
import type { Ticket, TicketMessage } from '@/lib/tickets'

export interface SampleTicket extends Ticket {
  category: 'billing' | 'technical' | 'account' | 'suggestion'
  customer: { name: string; company: string; email: string; phone: string; since: string }
}

const HOUR = 60
const DAY = 24 * HOUR

/** [gönderen, kaç dakika önce]; metin anahtarı sıradan üretilir. */
type Line = [TicketMessage['author'], number]
type Seed = Omit<SampleTicket, 'subject' | 'subjectSample' | 'messages'> & { lines: Line[] }

const seeds: Seed[] = [
  {
    id: 'invoice',
    no: 1048,
    category: 'billing',
    status: 'waiting',
    unread: true,
    customer: {
      name: 'Derya Koç',
      company: 'Mavi Yazılım Ltd.',
      email: 'derya@example.com',
      phone: '+90 555 000 00 01',
      since: '2025-03-12',
    },
    lines: [
      ['customer', 2 * DAY + 4 * HOUR],
      ['team', 2 * DAY],
      ['customer', DAY + 6 * HOUR],
      ['team', DAY + 2 * HOUR],
      ['customer', 35],
    ],
  },
  {
    id: 'export',
    no: 1047,
    category: 'technical',
    status: 'waiting',
    unread: true,
    customer: {
      name: 'Kerem Doğan',
      company: 'Doğan Lojistik',
      email: 'kerem@example.com',
      phone: '+90 555 000 00 02',
      since: '2026-01-20',
    },
    lines: [['customer', 3 * HOUR]],
  },
  {
    id: 'members',
    no: 1045,
    category: 'account',
    status: 'answered',
    unread: false,
    customer: {
      name: 'Lara Şen',
      company: 'Lara Dijital',
      email: 'lara@example.com',
      phone: '+90 555 000 00 03',
      since: '2024-11-05',
    },
    lines: [
      ['customer', DAY + 5 * HOUR],
      ['team', DAY + 3 * HOUR],
    ],
  },
  {
    id: 'darkReport',
    no: 1041,
    category: 'suggestion',
    status: 'answered',
    unread: false,
    customer: {
      name: 'Volkan Kaya',
      company: 'Atlas Grup',
      email: 'volkan@example.com',
      phone: '+90 555 000 00 04',
      since: '2025-08-17',
    },
    lines: [
      ['customer', 4 * DAY],
      ['team', 3 * DAY],
    ],
  },
  {
    id: 'login',
    no: 1036,
    category: 'technical',
    status: 'closed',
    unread: false,
    customer: {
      name: 'Selin Aksoy',
      company: 'Zirve E-Ticaret',
      email: 'selin@example.com',
      phone: '+90 555 000 00 05',
      since: '2025-05-30',
    },
    lines: [
      ['customer', 8 * DAY],
      ['team', 8 * DAY - 2 * HOUR],
      ['customer', 7 * DAY],
    ],
  },
]

/** Saatler sayfa açılışına göre hesaplanır; örnek talepler hep taze görünür. */
export function createTickets(now = dayjs()): SampleTicket[] {
  return seeds.map(({ lines, ...ticket }) => ({
    ...ticket,
    subject: '',
    subjectSample: { key: `uiKit.tickets.sample.${ticket.id}.subject` },
    messages: lines.map(([author, minutesAgo], index) => ({
      id: `${ticket.id}-${index + 1}`,
      author,
      body: '',
      sample: { key: `uiKit.tickets.sample.${ticket.id}.m${index + 1}` },
      sentAt: now.subtract(minutesAgo, 'minute').toISOString(),
    })),
  }))
}
