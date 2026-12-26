import dayjs from 'dayjs'
import type { ChatMessage, Conversation, MessageAuthor } from '@/lib/messages'

const HOUR = 60
const DAY = 24 * HOUR

/** [gönderen, metin anahtarı, kaç dakika önce] */
type Line = [MessageAuthor, string, number]

interface Seed {
  id: string
  name: string
  online: boolean
  unread: number
  lines: Line[]
}

const seeds: Seed[] = [
  {
    id: 'elif',
    name: 'Elif Demir',
    online: true,
    unread: 0,
    lines: [
      ['them', 'elif1', DAY + 3 * HOUR],
      ['me', 'elif2', DAY + 3 * HOUR - 6],
      ['them', 'elif3', 42],
      ['them', 'elif4', 41],
      ['me', 'elif5', 30],
      ['them', 'elif6', 12],
    ],
  },
  {
    id: 'mert',
    name: 'Mert Yıldız',
    online: true,
    unread: 2,
    lines: [
      ['me', 'mert1', 3 * HOUR],
      ['them', 'mert2', 75],
      ['them', 'mert3', 74],
    ],
  },
  {
    id: 'zeynep',
    name: 'Zeynep Kaya',
    online: false,
    unread: 1,
    lines: [
      ['me', 'zeynep1', DAY + 5 * HOUR],
      ['them', 'zeynep2', DAY + 2 * HOUR],
    ],
  },
  {
    id: 'can',
    name: 'Can Öztürk',
    online: false,
    unread: 0,
    lines: [
      ['them', 'can1', 3 * DAY],
      ['me', 'can2', 3 * DAY - 20],
    ],
  },
  {
    id: 'selin',
    name: 'Selin Aksoy',
    online: false,
    unread: 0,
    lines: [
      ['them', 'selin1', 6 * DAY],
      ['me', 'selin2', 6 * DAY - 45],
    ],
  },
]

/** Saatler sayfa açılışına göre hesaplanır; örnek yazışma hep taze görünür. */
export function createConversations(now = dayjs()): Conversation[] {
  return seeds.map(({ lines, ...conversation }) => ({
    ...conversation,
    messages: lines.map(
      ([author, key, minutesAgo]): ChatMessage => ({
        id: key,
        author,
        text: '',
        textKey: `uiKit.messages.sample.${key}`,
        sentAt: now.subtract(minutesAgo, 'minute').toISOString(),
        seen: true,
      }),
    ),
  }))
}
