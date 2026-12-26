import dayjs from 'dayjs'
import { foldText } from '@/lib/search'
import { EXPENSE_CATEGORIES, EXPENSE_STATES, MONTHLY_BUDGET } from '../expenses'
import { useFinanceStore } from '../store'

const FILTERS = ['all', ...EXPENSE_STATES] as const
export type ExpenseFilter = (typeof FILTERS)[number]

const AVERAGE_DAYS = 90
const AVERAGE_MONTHS = 3

const sumAmount = (items: readonly { amount: number }[]) =>
  items.reduce((sum, { amount }) => sum + amount, 0)

export function useExpensesPage() {
  const { bills, today } = storeToRefs(useFinanceStore())
  const { param, patch, filter, search, range, pageIndex } = useListQuery()

  const state = computed<ExpenseFilter>({
    get: () => FILTERS.find((value) => value === param('state')) ?? 'all',
    set: (value) => patch({ state: value === 'all' ? undefined : value, page: undefined }),
  })
  const category = filter('category')
  const found = computed(() => {
    const query = foldText(search.value.trim())
    const { from, to } = range.value ?? { from: '', to: '9999' }
    return bills.value
      .filter(
        (item) =>
          (!category.value || item.category === category.value) &&
          item.dueDate >= from &&
          item.dueDate <= to &&
          foldText(`${item.title} ${item.supplier?.name ?? ''}`).includes(query),
      )
      .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
  })
  const byState = (value: ExpenseFilter) =>
    value === 'all' ? found.value : found.value.filter((item) => item.state === value)
  const counts = computed(() => FILTERS.map((value) => ({ value, count: byState(value).length })))
  const list = useListRows(
    computed(() => byState(state.value)),
    {
      title: (a, b) => a.title.localeCompare(b.title, 'tr'),
      date: (a, b) => a.date.localeCompare(b.date),
      dueDate: (a, b) => a.dueDate.localeCompare(b.dueDate),
      amount: (a, b) => a.amount - b.amount,
    },
    pageIndex,
  )

  const month = computed(() => today.value.slice(0, 7))
  const kpis = computed(() => {
    const since = dayjs(today.value).subtract(AVERAGE_DAYS, 'day').format('YYYY-MM-DD')
    const paidSince = bills.value.filter(({ paidAt }) => paidAt && paidAt > since)
    return {
      paid: sumAmount(bills.value.filter(({ paidAt }) => paidAt?.startsWith(month.value))),
      payable: sumAmount(bills.value.filter(({ paidAt }) => !paidAt)),
      overdue: sumAmount(bills.value.filter((item) => item.state === 'overdue')),
      average: sumAmount(paidSince) / AVERAGE_MONTHS,
    }
  })
  /** Son ödemesi bu ay olan giderler, türün bütçesiyle. */
  const budget = computed(() =>
    EXPENSE_CATEGORIES.map((item) => ({
      category: item,
      budget: MONTHLY_BUDGET[item],
      spent: sumAmount(
        bills.value.filter(
          (bill) => bill.category === item && bill.dueDate.startsWith(month.value),
        ),
      ),
    })),
  )

  return { state, category, range, search, pageIndex, counts, kpis, budget, ...list }
}
