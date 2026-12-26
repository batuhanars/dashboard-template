import { createRandom } from '@/lib/mocks/random'
import { exitRateOf, nextPageOf, pickLandingPage, pickProfile } from '../data/sessions'
import type { Channel, Device } from '../sessions'
import { countBy } from '@/lib/count'

const START_COUNT = 34
/** Bir adımda sayfa değiştirme ya da çıkma olasılığı */
const MOVE_RATE = 0.03
/** Bir adımda yeni birinin gelme olasılığı; site kalabalıklaştıkça düşer. */
const ARRIVAL_RATE = 0.45
const TICK_MS = 2500
const MINUTES = 30
const EVENT_LIMIT = 9
const VIEWS_PER_MINUTE = [16, 32] as const
/** Sayfa açılmadan önce geçmiş sayılan adımlar; liste boş başlamaz. */
const WARM_UP_TICKS = 24

interface LiveVisitor {
  id: number
  pageId: string
  channel: Channel
  device: Device
  province: number
}
export interface LiveEvent {
  id: number
  kind: 'enter' | 'view' | 'cart' | 'purchase'
  visitor: LiveVisitor
  at: Date
}

/** Canlı yayının yerine geçen benzetim: ziyaretçiler gelir, sayfa değiştirir ve çıkar. */
export function useLiveVisitors() {
  const random = createRandom(Date.now())
  let lastId = 0

  const createVisitor = (pageId = pickLandingPage(random)): LiveVisitor => ({
    id: ++lastId,
    pageId,
    ...pickProfile(random),
  })
  const visitors = shallowRef<LiveVisitor[]>(
    Array.from({ length: START_COUNT }, () => {
      const landing = pickLandingPage(random)
      // Bir kısmı siteyi gezmeye çoktan başlamış
      return createVisitor(random.next() < 0.5 ? nextPageOf(landing, random) : landing)
    }),
  )
  const events = shallowRef<LiveEvent[]>([])
  /** Eskiden yeniye; sonuncusu içinde bulunulan dakika */
  const viewsByMinute = shallowRef<number[]>(
    Array.from({ length: MINUTES }, () => random.int(...VIEWS_PER_MINUTE)),
  )
  let minute = new Date(Date.now() - WARM_UP_TICKS * TICK_MS).getMinutes()

  function toEvent(visitor: LiveVisitor, isNew: boolean, at: Date): LiveEvent {
    const kind = isNew
      ? 'enter'
      : visitor.pageId === 'cart'
        ? 'cart'
        : visitor.pageId === 'thanks'
          ? 'purchase'
          : 'view'
    return { id: ++lastId, kind, visitor, at }
  }

  function tick(at = new Date()) {
    const moving = new Set(
      visitors.value.filter(() => random.next() < MOVE_RATE).map(({ id }) => id),
    )
    const moved: LiveVisitor[] = []
    const stayed = visitors.value.flatMap((visitor) => {
      if (!moving.has(visitor.id)) return [visitor]
      if (random.next() < exitRateOf(visitor.pageId)) return []
      const next = { ...visitor, pageId: nextPageOf(visitor.pageId, random) }
      moved.push(next)
      return [next]
    })
    const crowding = Math.max(0.2, 2 - stayed.length / START_COUNT)
    const arrived = random.next() < ARRIVAL_RATE * crowding ? [createVisitor()] : []
    visitors.value = [...stayed, ...arrived]

    const fresh = [
      ...moved.map((visitor) => toEvent(visitor, false, at)),
      ...arrived.map((visitor) => toEvent(visitor, true, at)),
    ]
    events.value = [...fresh.reverse(), ...events.value].slice(0, EVENT_LIMIT)

    const current = at.getMinutes()
    const history = current === minute ? viewsByMinute.value : [...viewsByMinute.value.slice(1), 0]
    minute = current
    viewsByMinute.value = history.map((count, i) =>
      i === history.length - 1 ? count + fresh.length : count,
    )
  }

  const { pause, resume } = useIntervalFn(() => tick(), TICK_MS)
  for (let i = WARM_UP_TICKS; i > 0; i--) tick(new Date(Date.now() - i * TICK_MS))

  // Sekme arka plandayken akış durur; elle durdurulduysa dönüşte başlamaz
  const isPaused = ref(false)
  const visibility = useDocumentVisibility()
  watch([visibility, isPaused], ([state, paused]) =>
    state === 'visible' && !paused ? resume() : pause(),
  )

  return {
    visitors,
    events,
    viewsByMinute,
    isPaused,
    pages: computed(() => countBy(visitors.value, ({ pageId }) => pageId)),
    channels: computed(() => countBy(visitors.value, ({ channel }) => channel)),
    provinces: computed(
      (): Record<number, number> =>
        Object.fromEntries(
          countBy(visitors.value, ({ province }) => province).map(({ id, value }) => [id, value]),
        ),
    ),
  }
}
