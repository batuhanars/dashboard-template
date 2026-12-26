import dayjs from 'dayjs'
import { bucketsOf, changePct, sumBy, sumByBucket } from '@/lib/period'
import { agingOf, balanceAt, collections, outgoings, sumOf, type CashEntry } from '../cash'
import { useFinanceStore } from '../store'

const WINDOW_DAYS = 30
const LONG_DAYS = 90
const MONTHS = 12
const UPCOMING_DAYS = 14
const LIST_COUNT = 5

/** Özet sayfası: kasadaki para, giren çıkan, alacaklar ve sıradaki ödemeler. */
export function useFinanceOverview() {
  const { invoices, summaries, expenses, today } = storeToRefs(useFinanceStore())

  const daysAgo = (days: number) => dayjs(today.value).subtract(days, 'day').format('YYYY-MM-DD')
  /** `from` dahil değil, `to` dahil. */
  const between = (entries: readonly CashEntry[], from: string, to: string) =>
    entries.filter(([day]) => day > from && day <= to)

  const incoming = computed(() => collections(invoices.value))
  const outgoing = computed(() => outgoings(expenses.value))
  const unpaidExpenses = computed(() =>
    expenses.value
      .filter(({ paidAt }) => !paidAt)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
  )

  const kpis = computed(() => {
    const [now, monthAgo, twoMonthsAgo] = [
      today.value,
      daysAgo(WINDOW_DAYS),
      daysAgo(2 * WINDOW_DAYS),
    ]
    const days = bucketsOf(
      { start: dayjs(monthAgo).add(1, 'day'), end: dayjs(now).add(1, 'day') },
      'day',
    )
    const balance = balanceAt(incoming.value, outgoing.value, now)
    const balanceBefore = balanceAt(incoming.value, outgoing.value, monthAgo)
    const collected = between(incoming.value, monthAgo, now)
    const collectedBefore = between(incoming.value, twoMonthsAgo, monthAgo)
    return {
      balance: {
        // Eksideki kasaya göre yüzde yanıltır
        value: balance,
        change: balanceBefore > 0 ? changePct(balance, balanceBefore) : undefined,
        trend: days.map((day) => balanceAt(incoming.value, outgoing.value, day)),
      },
      collected: {
        value: sumOf(collected),
        change: changePct(sumOf(collected), sumOf(collectedBefore)),
        trend: sumByBucket(collected, days, 'day'),
      },
      receivable: summaries.value.reduce((sum, { remaining }) => sum + remaining, 0),
      payable: unpaidExpenses.value.reduce((sum, { amount }) => sum + amount, 0),
    }
  })

  const months = computed(() => {
    const end = dayjs(today.value).startOf('month').add(1, 'month')
    return bucketsOf({ start: end.subtract(MONTHS, 'month'), end }, 'month')
  })
  const overdue = computed(() =>
    summaries.value
      .filter(({ state }) => state === 'overdue')
      .sort((a, b) => b.daysLate - a.daysLate),
  )

  return {
    today,
    kpis,
    months,
    monthlyIn: computed(() => sumByBucket(incoming.value, months.value, 'month')),
    monthlyOut: computed(() => sumByBucket(outgoing.value, months.value, 'month')),
    aging: computed(() => agingOf(summaries.value)),
    overdue: computed(() => overdue.value.slice(0, LIST_COUNT)),
    overdueCount: computed(() => overdue.value.length),
    upcoming: computed(() => {
      const limit = dayjs(today.value).add(UPCOMING_DAYS, 'day').format('YYYY-MM-DD')
      return unpaidExpenses.value.filter(({ dueDate }) => dueDate <= limit).slice(0, LIST_COUNT)
    }),
    categories: computed(() =>
      sumBy(
        expenses.value
          .filter(({ paidAt }) => paidAt && paidAt > daysAgo(LONG_DAYS))
          .map(({ category, amount }) => [category, amount] as const),
      ),
    ),
    customers: computed(() => {
      const names = new Map(summaries.value.map(({ contact }) => [contact.id, contact.name]))
      return sumBy(
        summaries.value.flatMap(({ contactId, payments }) =>
          payments
            .filter(({ date }) => date > daysAgo(LONG_DAYS))
            .map(({ amount }) => [contactId, amount] as const),
        ),
      )
        .slice(0, LIST_COUNT)
        .map((item) => ({ ...item, name: names.get(item.id) ?? '' }))
    }),
  }
}

export type FinanceOverview = ReturnType<typeof useFinanceOverview>
