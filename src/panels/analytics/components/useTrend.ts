import dayjs from 'dayjs'
import type { DateRange } from '@/lib/date-range'
import { bucketsOf } from '@/lib/period'
import type { Session } from '../sessions'
import { groupByBucket } from '../stats'
import { useAnalyticsStore } from '../store'

/** Bir ölçünün seçili dönem ve önceki dönem boyunca değişimi; `measure` her dilim için çağrılır. */
export function useTrend(measure: (sessions: Session[]) => number) {
  const store = useAnalyticsStore()

  const bucketsIn = ({ from, to }: DateRange) =>
    bucketsOf({ start: dayjs(from), end: dayjs(to).add(1, 'day') }, store.granularity)
  const valuesOf = (sessions: readonly Session[], keys: readonly string[]) =>
    groupByBucket(sessions, keys, store.granularity).map(measure)

  const buckets = computed(() => bucketsIn(store.range))
  return {
    buckets,
    /** Henüz gelmemiş saatler ve günler çizilmez. */
    current: computed(() => {
      const now = dayjs().format('YYYY-MM-DDTHH:00')
      return valuesOf(store.current, buckets.value).map((value, i) =>
        (buckets.value[i] ?? '') > now ? null : value,
      )
    }),
    previous: computed(() =>
      store.previous && store.previousRange
        ? valuesOf(store.previous, bucketsIn(store.previousRange))
        : null,
    ),
  }
}
