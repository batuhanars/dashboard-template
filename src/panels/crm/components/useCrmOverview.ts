import dayjs from 'dayjs'
import { bucketsOf, changePct, shiftPeriod, sumBy, sumByBucket, type Period } from '@/lib/period'
import { OPEN_STAGES, isOpenDeal, stageDotClass } from '../deals'
import { MONTHLY_TARGET } from '../data/companies'
import { closedIn, forecastEntries, openAt, totalValue, winRate, wonOf } from '../stats'
import { useCrmStore } from '../store'

const WINDOW_DAYS = 30
/** Oran ve ortalama için otuz gün az kayıt içerir. */
const LONG_DAYS = 90
const PAST_MONTHS = 6
const FUTURE_MONTHS = 2
const STEP_COUNT = 5

/** Özet sayfası: satış hattının büyüklüğü, ayın hedefi ve bugün yapılacaklar. */
export function useCrmOverview() {
  const store = useCrmStore()
  const { deals, today } = storeToRefs(store)

  /** Bugün dahil son `days` gün. */
  const lastDays = (days: number): Period => {
    const end = dayjs(today.value).add(1, 'day')
    return { start: end.subtract(days, 'day'), end }
  }
  const entriesOf = (list: { closedAt: string | null; value: number }[]) =>
    list.map(({ closedAt, value }) => [closedAt ?? today.value, value] as const)

  const openDeals = computed(() => deals.value.filter(isOpenDeal))

  const kpis = computed(() => {
    const [month, quarter] = [lastDays(WINDOW_DAYS), lastDays(LONG_DAYS)]
    const won = wonOf(closedIn(deals.value, month))
    const wonBefore = wonOf(closedIn(deals.value, shiftPeriod(month, -WINDOW_DAYS)))
    const closed = closedIn(deals.value, quarter)
    const closedBefore = closedIn(deals.value, shiftPeriod(quarter, -LONG_DAYS))
    const average = (list: typeof closed) => {
      const wins = wonOf(list)
      return wins.length ? totalValue(wins) / wins.length : 0
    }
    const days = bucketsOf(month, 'day')
    const openTrend = days.map((day) => totalValue(openAt(deals.value, day)))
    const monthAgo = dayjs(today.value).subtract(WINDOW_DAYS, 'day').format('YYYY-MM-DD')
    const open = totalValue(openDeals.value)
    return {
      open: {
        value: open,
        change: changePct(open, totalValue(openAt(deals.value, monthAgo))),
        trend: openTrend,
      },
      won: {
        value: totalValue(won),
        change: changePct(totalValue(won), totalValue(wonBefore)),
        trend: sumByBucket(entriesOf(won), days, 'day'),
      },
      winRate: {
        value: winRate(closed),
        change: changePct(winRate(closed), winRate(closedBefore)),
      },
      average: {
        value: average(closed),
        change: changePct(average(closed), average(closedBefore)),
      },
    }
  })

  const months = computed(() => {
    const month = dayjs(today.value).startOf('month')
    return bucketsOf(
      { start: month.subtract(PAST_MONTHS, 'month'), end: month.add(FUTURE_MONTHS + 1, 'month') },
      'month',
    )
  })
  const forecast = computed(() =>
    sumByBucket(forecastEntries(deals.value, today.value), months.value, 'month').map(Math.round),
  )
  const monthlyWon = computed(() =>
    sumByBucket(entriesOf(wonOf(deals.value)), months.value, 'month'),
  )

  const goal = computed(() => {
    const won = monthlyWon.value[PAST_MONTHS] ?? 0
    const expected = forecast.value[PAST_MONTHS] ?? 0
    return {
      target: MONTHLY_TARGET,
      won,
      expected,
      remaining: Math.max(0, MONTHLY_TARGET - won),
      progress: Math.round((won / MONTHLY_TARGET) * 100),
    }
  })

  const stages = computed(() =>
    OPEN_STAGES.map((stage) => {
      const list = openDeals.value.filter((deal) => deal.stage === stage)
      return { stage, dotClass: stageDotClass[stage], count: list.length, value: totalValue(list) }
    }),
  )

  /** Günü gelen ve geçen adımlar önce; sonra en yakın olanlar. */
  const steps = computed(() =>
    openDeals.value
      .flatMap((deal) => (deal.nextStep ? [{ deal, step: deal.nextStep }] : []))
      .sort((a, b) => a.step.date.localeCompare(b.step.date)),
  )

  const quarterClosed = computed(() => closedIn(deals.value, lastDays(LONG_DAYS)))

  return {
    kpis,
    months,
    monthlyWon,
    forecast,
    goal,
    stages,
    steps: computed(() => steps.value.slice(0, STEP_COUNT)),
    dueCount: computed(() => steps.value.filter(({ step }) => step.date <= today.value).length),
    repSales: computed(() =>
      sumBy([
        // Satışı olmayan temsilci de listede kalır
        ...store.reps.map(({ id }) => [id, 0] as const),
        ...wonOf(quarterClosed.value).map(({ ownerId, value }) => [ownerId, value] as const),
      ]).map((item) => ({
        ...item,
        name: store.reps.find(({ id }) => id === item.id)?.name ?? '',
      })),
    ),
    losses: computed(() =>
      sumBy(
        quarterClosed.value.flatMap(({ lossReason }) =>
          lossReason ? [[lossReason, 1] as const] : [],
        ),
      ),
    ),
  }
}

export type CrmOverview = ReturnType<typeof useCrmOverview>
