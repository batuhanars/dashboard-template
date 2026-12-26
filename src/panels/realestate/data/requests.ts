import dayjs from 'dayjs'
import { personAt } from '@/lib/mocks/people'
import { createRandom } from '@/lib/mocks/random'
import type { Listing } from '../listings'
import { matchesOf, type ClientRequest } from '../requests'
import { findClash, type Outcome, type Viewing } from '../viewings'
import { districtNames } from './listings'

const SEED = 17
const OPEN_COUNT = 24
const CLOSED_COUNT = 8
const FIRST_PERSON = 60
const PAST_DAYS = 24
const NEXT_DAYS = 6
const DAILY = [2, 5] as const
const SUNDAY = 0

const NOTES = [
  'Okula yakın olması önemli.',
  'Taşınma tarihi esnek.',
  'Hafta sonu yer görebiliyor.',
  'Krediyle alacak, tapuda sorun istemiyor.',
  'Evcil hayvanı var.',
  '',
  '',
]

/** Yayındaki ilanlara bakılarak kurulur: her talebin en az bir karşılığı olur. */
export function createRequests(listings: readonly Listing[]): ClientRequest[] {
  const random = createRandom(SEED)
  const active = listings.filter(({ status }) => status === 'active')
  return Array.from({ length: OPEN_COUNT + CLOSED_COUNT }, (_, i) => {
    const listing = active[(i * 5) % active.length] as Listing
    const { name, phone } = personAt(FIRST_PERSON + i)
    const step = listing.purpose === 'sale' ? 250_000 : 5_000
    const other = random.pick(districtNames)
    return {
      id: `request-${i + 1}`,
      name,
      phone,
      purpose: listing.purpose,
      kind: listing.kind,
      districts: [...new Set([listing.district, other])],
      maxPrice: Math.ceil((listing.price * (1 + random.next() * 0.35)) / step) * step,
      minArea: Math.floor((listing.area * (0.7 + random.next() * 0.3)) / 10) * 10,
      minRooms: Math.max(0, listing.rooms - random.int(0, 1)),
      note: random.pick(NOTES),
      createdAt: dayjs()
        .startOf('hour')
        .subtract(random.int(1, 60), 'day')
        .hour(random.int(9, 18))
        .toISOString(),
      isOpen: i < OPEN_COUNT,
    }
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Son haftaların sonuçlanmış, önümüzdeki günlerin planlı gösterimleri; saat sırasıyla. */
export function createViewings(
  requests: readonly ClientRequest[],
  listings: readonly Listing[],
): Viewing[] {
  const random = createRandom(SEED + 1)
  const now = dayjs()
  const pairs = requests
    .filter(({ isOpen }) => isOpen)
    .flatMap((request) =>
      matchesOf(request, listings)
        .slice(0, 4)
        .map(({ listing }) => ({ request, listing })),
    )
  const viewings: Viewing[] = []
  for (let offset = -PAST_DAYS; offset <= NEXT_DAYS; offset++) {
    const day = now.startOf('day').add(offset, 'day')
    if (day.day() === SUNDAY && offset) continue
    for (let i = random.int(...DAILY); i > 0; i--) {
      const at = day.hour(random.int(10, 18)).minute(random.pick([0, 30]))
      // Gösterim, ilandan ve talepten önce olamaz
      const ready = pairs.filter(
        ({ request, listing }) => at.isAfter(listing.listedAt) && at.isAfter(request.createdAt),
      )
      if (!ready.length) continue
      const { request, listing } = random.pick(ready)
      const roll = random.next()
      const outcome: Outcome =
        roll < 0.12
          ? 'offer'
          : roll < 0.5
            ? 'interested'
            : roll < 0.82
              ? 'notInterested'
              : roll < 0.92
                ? 'noShow'
                : 'cancelled'
      const draft = {
        listingId: listing.id,
        requestId: request.id,
        agentId: listing.agentId,
        at: at.toISOString(),
      }
      const isRepeated = viewings.some(
        ({ listingId, requestId }) => listingId === listing.id && requestId === request.id,
      )
      if (isRepeated || findClash(viewings, draft)) continue
      // Bugünün ve dünün geçmiş gösterimleri sonuç bekler
      const isResolved = offset < -1 || (offset === -1 && random.next() < 0.5)
      viewings.push({
        ...draft,
        id: `viewing-${viewings.length + 1}`,
        outcome: isResolved ? outcome : null,
      })
    }
  }
  return viewings.sort((a, b) => a.at.localeCompare(b.at))
}
