import dayjs from 'dayjs'
import { bucketsOf, changePct, sumBy, sumByBucket } from '@/lib/period'
import { provinceName } from '@/lib/turkey-provinces'
import { acceptedAt, deliveredAt, isLate, isOpen, statusOf, type Shipment } from '../shipments'
import { useCargoStore } from '../store'

const WEEK = 7
const TREND_DAYS = 14
const MONTH = 30
const LIST_COUNT = 6

/** Özet sayfası: günlük trafik, açık gönderilerin yeri ve gecikenler. */
export function useCargoOverview() {
  const store = useCargoStore()
  const today = computed(() => dayjs(store.now).startOf('day'))
  const since = (days: number) => today.value.subtract(days, 'day')

  const accepted = computed(() => store.shipments.map(acceptedAt))
  const delivered = computed(() =>
    store.shipments.flatMap((shipment) => deliveredAt(shipment) ?? []),
  )
  /** Bugün bitmediği için eğilime katılmaz. */
  const days = computed(() => bucketsOf({ start: since(TREND_DAYS), end: today.value }, 'day'))
  const daily = (dates: readonly string[]) =>
    sumByBucket(
      dates.map((date) => [date, 1] as const),
      days.value,
      'day',
    )
  /** Bugün, geçen haftanın aynı saatine kadar olan kısmıyla karşılaştırılır. */
  function todayStats(dates: readonly string[]) {
    const from = since(WEEK).toISOString()
    const to = dayjs(store.now).subtract(WEEK, 'day').toISOString()
    const value = dates.filter((date) => date >= today.value.toISOString()).length
    const previous = dates.filter((date) => date >= from && date <= to).length
    return { value, change: changePct(value, previous), trend: daily(dates) }
  }

  const open = computed(() => store.shipments.filter(isOpen))
  const recent = computed(() => {
    const from = since(MONTH).toISOString()
    return store.shipments.filter((shipment) => acceptedAt(shipment) >= from)
  })

  return {
    kpis: computed(() => {
      const done = recent.value.flatMap((shipment) => {
        const at = deliveredAt(shipment)
        return at ? [at <= shipment.promisedAt] : []
      })
      return {
        accepted: todayStats(accepted.value),
        delivered: todayStats(delivered.value),
        open: open.value.length,
        onTime: done.length ? (done.filter(Boolean).length / done.length) * 100 : 0,
      }
    }),
    traffic: computed(() => ({
      days: days.value,
      accepted: daily(accepted.value),
      delivered: daily(delivered.value),
    })),
    openByStatus: computed(() =>
      sumBy(open.value.map((shipment) => [statusOf(shipment), 1] as const)),
    ),
    /** Sözü en çok geçen önde */
    late: computed(() =>
      open.value
        .filter((shipment) => isLate(shipment, store.now))
        .sort((a, b) => a.promisedAt.localeCompare(b.promisedAt)),
    ),
    /** En çok gönderi taşınan şehirler arası hatlar */
    routes: computed(() => {
      const cityOf = (id: string) => provinceName(store.plateOf(id) ?? 0)
      const routeOf = ({ fromId, toId }: Shipment) => [cityOf(fromId), cityOf(toId)] as const
      return sumBy(
        recent.value
          .map(routeOf)
          .filter(([from, to]) => from !== to)
          .map(([from, to]) => [`${from} → ${to}`, 1] as const),
      )
        .slice(0, LIST_COUNT)
        .map(({ id, value }) => ({ id, value, name: id }))
    }),
    listCount: LIST_COUNT,
  }
}

export type CargoOverview = ReturnType<typeof useCargoOverview>
