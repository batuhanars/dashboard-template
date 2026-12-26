import dayjs from 'dayjs'
import { compareEvents, eventEnd, eventStart, toDateKey } from '@/lib/calendar'
import { bucketsOf, changePct, shiftPeriod, sumByBucket, type Period } from '@/lib/period'
import type { Appointment } from '../appointments'
import { isOpen } from '../appointments'
import { appointmentsIn, busyCells, isActive, minutesOf, occupancy } from '../stats'
import { useBookingStore } from '../store'

const WINDOW_DAYS = 30
const UPCOMING_COUNT = 7
const PENDING_COUNT = 7

/** Özet sayfası: bugünün akışı, onay bekleyenler ve son 30 günün gidişi. */
export function useBookingOverview() {
  const store = useBookingStore()
  const { appointments, now } = storeToRefs(store)

  const today = computed(() => toDateKey(now.value))
  /** Bugün hariç son 30 gün: yarım gün önceki dönemle karşılaştırılmaz. */
  const period = computed<Period>(() => {
    const end = dayjs(today.value)
    return { start: end.subtract(WINDOW_DAYS, 'day'), end }
  })
  const active = computed(() => appointments.value.filter(isActive))
  const countOn = (date: string) => active.value.filter((item) => item.date === date).length

  const firstVisits = computed(() => {
    const first = new Map<string, string>()
    for (const { client, date } of active.value) {
      const known = first.get(client.id)
      if (!known || date < known) first.set(client.id, date)
    }
    return [...first.values()]
  })

  function measure(window: Period) {
    const list = appointmentsIn(active.value, window)
    const [from, to] = [window.start.format('YYYY-MM-DD'), window.end.format('YYYY-MM-DD')]
    return {
      revenue: revenueOf(list).reduce((sum, [, value]) => sum + value, 0),
      occupancy: occupancy(list, store.specialists, window),
      newClients: firstVisits.value.filter((date) => date >= from && date < to).length,
    }
  }
  const revenueOf = (list: readonly Appointment[]) =>
    list.filter(({ status }) => status === 'done').map((item) => [item.date, item.price] as const)

  const kpis = computed(() => {
    const current = measure(period.value)
    const previous = measure(shiftPeriod(period.value, -WINDOW_DAYS))
    const lastWeek = dayjs(today.value).subtract(7, 'day').format('YYYY-MM-DD')
    const days = bucketsOf(period.value, 'day')
    const inPeriod = appointmentsIn(active.value, period.value)
    const daily = (entries: (readonly [string, number])[]) => sumByBucket(entries, days, 'day')
    return {
      today: {
        value: countOn(today.value),
        change: changePct(countOn(today.value), countOn(lastWeek)),
        trend: daily(inPeriod.map(({ date }) => [date, 1] as const)),
      },
      occupancy: {
        value: current.occupancy,
        change: changePct(current.occupancy, previous.occupancy),
        trend: daily(inPeriod.map((item) => [item.date, minutesOf(item)] as const)),
      },
      revenue: {
        value: current.revenue,
        change: changePct(current.revenue, previous.revenue),
        trend: daily(revenueOf(inPeriod)),
      },
      newClients: {
        value: current.newClients,
        change: changePct(current.newClients, previous.newClients),
        trend: daily(firstVisits.value.map((date) => [date, 1] as const)),
      },
    }
  })

  /** Süren ve gelecek randevular; bugün bittiyse yarınınkiler görünür. */
  const upcoming = computed(() =>
    active.value
      .filter((item) => isOpen(item) && item.date >= today.value && eventEnd(item) > now.value)
      .sort(compareEvents)
      .slice(0, UPCOMING_COUNT),
  )
  const pending = computed(() =>
    active.value
      .filter((item) => item.status === 'pending' && eventStart(item) > now.value)
      .sort(compareEvents),
  )

  const week = computed<Period>(() => {
    const start = dayjs(today.value)
    return { start, end: start.add(7, 'day') }
  })
  const loads = computed(() => {
    const list = appointmentsIn(active.value, week.value)
    return store.specialists.map((specialist) => ({
      ...specialist,
      load: occupancy(list, [specialist], week.value),
      count: list.filter((item) => item.specialistId === specialist.id).length,
    }))
  })

  return {
    today,
    now,
    kpis,
    upcoming,
    pending,
    pendingShown: computed(() => pending.value.slice(0, PENDING_COUNT)),
    loads,
    busy: computed(() => busyCells(appointmentsIn(active.value, period.value))),
  }
}

export type BookingOverview = ReturnType<typeof useBookingOverview>
