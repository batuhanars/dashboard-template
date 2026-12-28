import dayjs from 'dayjs'
import { bucketsOf, changePct, sumByBucket } from '@/lib/period'
import { BRANCHES } from '../clinic'
import { useHealthStore } from '../store'
import { isOpenVisit, minutesBetween, stageTimer, type Visit } from '../visits'

const WEEK = 7
const TREND_DAYS = 14
const MONTH = 30
const LIST_COUNT = 6

const averageOf = (values: readonly number[]): number =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0
const waitsOf = (visits: readonly Visit[]): number[] =>
  visits.flatMap(({ arrivedAt, calledAt }) =>
    calledAt ? [minutesBetween(arrivedAt, calledAt)] : [],
  )
const lengthsOf = (visits: readonly Visit[]): number[] =>
  visits.flatMap(({ calledAt, doneAt }) =>
    calledAt && doneAt ? [minutesBetween(calledAt, doneAt)] : [],
  )

/** Özet sayfası: bugünün hastaları, bekleme süreleri, doktorlar ve ilgi isteyen tahliller. */
export function useHealthOverview() {
  const store = useHealthStore()

  const start = computed(() => dayjs(store.today))
  const keyOf = (days: number) => start.value.subtract(days, 'day').format('YYYY-MM-DD')
  const todayVisits = computed(() => store.visits.filter(({ day }) => day === store.today))
  /** Bugün hariç son 30 gün */
  const month = computed(() => {
    const from = keyOf(MONTH)
    return store.visits.filter(({ day }) => day >= from && day < store.today)
  })
  /** Bugün bitmediği için eğilime katılmaz; kapalı pazarlar atlanır. */
  const days = computed(() =>
    bucketsOf({ start: start.value.subtract(TREND_DAYS, 'day'), end: start.value }, 'day').filter(
      (day) => month.value.some((visit) => visit.day === day),
    ),
  )
  const visitsByDay = computed(() =>
    days.value.map((day) => month.value.filter((visit) => visit.day === day)),
  )

  const kpis = computed(() => {
    const lastWeek = keyOf(WEEK)
    const until = dayjs(store.now).subtract(WEEK, 'day').toISOString()
    // Yarım gün, geçen haftanın aynı saatine kadar olan kısmıyla karşılaştırılır
    const previous = month.value.filter(
      ({ day, arrivedAt }) => day === lastWeek && arrivedAt <= until,
    )
    const registered = store.patients.map(({ registeredAt }) => registeredAt)
    const registeredIn = (from: string, to: string) =>
      registered.filter((day) => day > from && day <= to).length
    const newPatients = registeredIn(keyOf(MONTH), store.today)
    /** Bugün henüz ölçüm yoksa sıfır değil boş döner. */
    const averageToday = (read: (visits: readonly Visit[]) => number[]) => {
      const values = read(todayVisits.value)
      if (!values.length) return { value: null, change: undefined }
      const value = averageOf(values)
      return { value, change: changePct(value, averageOf(read(month.value))) }
    }
    return {
      today: {
        value: todayVisits.value.length,
        change: changePct(todayVisits.value.length, previous.length),
        trend: visitsByDay.value.map((visits) => visits.length),
      },
      wait: {
        ...averageToday(waitsOf),
        trend: visitsByDay.value.map((visits) => averageOf(waitsOf(visits))),
      },
      exam: {
        ...averageToday(lengthsOf),
        trend: visitsByDay.value.map((visits) => averageOf(lengthsOf(visits))),
      },
      newPatients: {
        value: newPatients,
        change: changePct(newPatients, registeredIn(keyOf(MONTH * 2), keyOf(MONTH))),
        trend: sumByBucket(
          registered.map((day) => [day, 1] as const),
          days.value,
          'day',
        ),
      },
    }
  })

  /** Günlere ve branşlara göre gelen hasta */
  const traffic = computed(() => ({
    days: days.value,
    series: BRANCHES.map((branch) => ({
      branch,
      counts: visitsByDay.value.map(
        (visits) =>
          visits.filter(({ doctorId }) => store.findDoctor(doctorId)?.branch === branch).length,
      ),
    })),
  }))

  const doctors = computed(() =>
    store.doctors.map((doctor) => {
      const own = todayVisits.value.filter(({ doctorId }) => doctorId === doctor.id)
      return {
        ...doctor,
        exam: store.examOf(doctor.id) ?? null,
        waiting: own.filter(({ status }) => status === 'waiting').length,
        seen: own.filter(({ status }) => status === 'done').length,
      }
    }),
  )

  return {
    kpis,
    traffic,
    doctors,
    /** Bekleyenler: öncelikliler önde, sonra en uzun bekleyen. */
    waiting: computed(() =>
      store.visits
        .filter(({ status }) => status === 'waiting')
        .sort(
          (a, b) => Number(b.priority) - Number(a.priority) || a.stageAt.localeCompare(b.stageAt),
        ),
    ),
    openCount: computed(() => store.visits.filter(isOpenVisit).length),
    lateCount: computed(
      () =>
        store.visits.filter(
          (visit) => isOpenVisit(visit) && stageTimer(visit, store.now).tone === 'danger',
        ).length,
    ),
    /** İncelenmemiş, sınır dışı sonuçlar; kritik olanlar önde. */
    attention: computed(() =>
      store.labSummaries
        .filter(({ state, abnormal }) => state === 'toReview' && abnormal.length)
        .sort((a, b) => Number(b.critical) - Number(a.critical)),
    ),
    listCount: LIST_COUNT,
  }
}

export type HealthOverview = ReturnType<typeof useHealthOverview>
