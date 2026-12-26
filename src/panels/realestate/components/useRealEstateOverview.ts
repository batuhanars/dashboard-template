import dayjs from 'dayjs'
import { bucketsOf, changePct, sumBy, sumByBucket } from '@/lib/period'
import { commissionOf, KINDS, PURPOSES } from '../listings'
import { useRealEstateStore } from '../store'

const MONTHS = 12
const QUARTER_DAYS = 90
/** Bu kadar gün yayında kalıp gösterim almayan ilan ilgi ister */
const STALE_DAYS = 45
const LIST_COUNT = 5

/** Özet sayfası: komisyonlar, portföy ve günün programı. */
export function useRealEstateOverview() {
  const store = useRealEstateStore()
  const today = computed(() => dayjs(store.now).startOf('day'))

  const active = computed(() => store.listings.filter(({ status }) => status !== 'closed'))
  const closed = computed(() =>
    store.listings.flatMap((listing) =>
      listing.closedAt
        ? [{ listing, at: listing.closedAt, commission: commissionOf(listing) }]
        : [],
    ),
  )
  const months = computed(() =>
    bucketsOf(
      {
        start: today.value.startOf('month').subtract(MONTHS - 1, 'month'),
        end: today.value.endOf('month'),
      },
      'month',
    ),
  )
  const commissionBy = computed(() =>
    PURPOSES.map((purpose) => ({
      purpose,
      values: sumByBucket(
        closed.value
          .filter(({ listing }) => listing.purpose === purpose)
          .map(({ at, commission }) => [at, commission] as const),
        months.value,
        'month',
      ),
    })),
  )

  const kpis = computed(() => {
    const now = dayjs(store.now)
    const from = now.startOf('month')
    const inRange = (start: dayjs.Dayjs, end: dayjs.Dayjs) =>
      closed.value.filter(({ at }) => at >= start.toISOString() && at <= end.toISOString())
    const current = inRange(from, now)
    // Ay bitmediği için geçen ayın aynı gününe kadar olan kısmıyla karşılaştırılır
    const previous = inRange(from.subtract(1, 'month'), now.subtract(1, 'month'))
    const total = (items: typeof current) =>
      items.reduce((sum, { commission }) => sum + commission, 0)
    return {
      commission: { value: total(current), change: changePct(total(current), total(previous)) },
      deals: { value: current.length, change: changePct(current.length, previous.length) },
      active: active.value.length,
      requests: store.requests.filter(({ isOpen }) => isOpen).length,
    }
  })

  return {
    kpis,
    months,
    commissionBy,
    portfolio: computed(() =>
      KINDS.map((kind) => ({
        kind,
        count: active.value.filter((listing) => listing.kind === kind).length,
      })).filter(({ count }) => count),
    ),
    /** Son üç ayda danışman başına komisyon */
    topAgents: computed(() => {
      const since = today.value.subtract(QUARTER_DAYS, 'day').toISOString()
      return sumBy(
        closed.value
          .filter(({ at }) => at >= since)
          .map(({ listing, commission }) => [listing.agentId, commission] as const),
      ).map(({ id, value }) => ({ id, value, name: store.agentName(id) }))
    }),
    todayViewings: computed(() =>
      store.viewings.filter(
        ({ at, outcome }) => outcome !== 'cancelled' && dayjs(at).isSame(today.value, 'day'),
      ),
    ),
    /** Uzun süredir yayında olup hiç gösterimi olmayan ilanlar */
    stale: computed(() => {
      const shown = new Set(store.viewings.map(({ listingId }) => listingId))
      const before = today.value.subtract(STALE_DAYS, 'day').toISOString()
      return store.listings
        .filter(
          ({ id, status, listedAt }) => status === 'active' && listedAt < before && !shown.has(id),
        )
        .sort((a, b) => a.listedAt.localeCompare(b.listedAt))
        .slice(0, LIST_COUNT)
    }),
  }
}

export type RealEstateOverview = ReturnType<typeof useRealEstateOverview>
