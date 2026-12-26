import dayjs from 'dayjs'
import { bucketsOf, sumByBucket } from '@/lib/period'
import { successRate, type Delivery } from '../deliveries'
import { useCargoStore } from '../store'

const MONTH = 30
const TREND_DAYS = 14

/** Kuryenin bugünkü dağıtımı ve geçmiş başarısı. */
export function useCourierDetail(id: () => string) {
  const store = useCargoStore()
  const today = computed(() => dayjs(store.now).startOf('day'))
  const since = (days: number) => today.value.subtract(days, 'day')

  const courier = computed(() => store.couriers.find((item) => item.id === id()))
  const own = computed(() => store.deliveries.filter(({ courierId }) => courierId === id()))

  /** Bekleyenler önde; önceki günden kalan da görünür. */
  const route = computed(() =>
    own.value
      .filter(({ outAt, result }) => !result || outAt >= today.value.toISOString())
      .sort(
        (a, b) =>
          Number(!!a.result) - Number(!!b.result) ||
          (b.resultAt ?? '').localeCompare(a.resultAt ?? ''),
      ),
  )
  const recent = computed(() =>
    own.value.filter(({ outAt, result }) => result && outAt >= since(MONTH).toISOString()),
  )

  const trend = computed(() => {
    const days = bucketsOf({ start: since(TREND_DAYS), end: today.value }, 'day')
    const countOf = (value: Delivery['result']) =>
      sumByBucket(
        own.value.flatMap(({ result, resultAt }) =>
          result === value && resultAt ? [[resultAt, 1] as const] : [],
        ),
        days,
        'day',
      )
    return { days, delivered: countOf('delivered'), undelivered: countOf('undelivered') }
  })

  return {
    courier,
    route,
    trend,
    pending: computed(() =>
      route.value.filter(({ result }) => !result).map(({ shipment }) => shipment),
    ),
    success: computed(() => ({
      rate: Math.round(successRate(recent.value) ?? 0),
      count: recent.value.length,
    })),
    /** Dağıtımın devredilebileceği, aynı şubedeki kuryeler */
    colleagues: computed(() =>
      store.couriers.filter(
        (item) => item.branchId === courier.value?.branchId && item.id !== courier.value.id,
      ),
    ),
  }
}
