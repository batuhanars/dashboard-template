import { foldText } from '@/lib/search'
import { CONTACT_KINDS } from '../contacts'
import { useFinanceStore } from '../store'

const FILTERS = ['all', ...CONTACT_KINDS, 'open'] as const
export type AccountFilter = (typeof FILTERS)[number]

export function useAccountsPage() {
  const { accounts } = storeToRefs(useFinanceStore())
  const { param, patch, search, pageIndex } = useListQuery()

  const filter = computed<AccountFilter>({
    get: () => FILTERS.find((value) => value === param('type')) ?? 'all',
    set: (value) => patch({ type: value === 'all' ? undefined : value, page: undefined }),
  })
  const found = computed(() => {
    const query = foldText(search.value.trim())
    return accounts.value
      .filter(({ name, person }) => foldText(`${name} ${person}`).includes(query))
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
  })
  function byFilter(value: AccountFilter) {
    if (value === 'all') return found.value
    if (value === 'open') return found.value.filter(({ balance }) => balance)
    return found.value.filter(({ kind }) => kind === value)
  }
  const counts = computed(() => FILTERS.map((value) => ({ value, count: byFilter(value).length })))
  const list = useListRows(
    computed(() => byFilter(filter.value)),
    {
      name: (a, b) => a.name.localeCompare(b.name, 'tr'),
      lastDate: (a, b) => (a.lastDate ?? '').localeCompare(b.lastDate ?? ''),
      overdue: (a, b) => a.overdue - b.overdue,
      balance: (a, b) => a.balance - b.balance,
    },
    pageIndex,
  )

  const kpis = computed(() => {
    const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
    const receivable = sum(accounts.value.map(({ balance }) => Math.max(0, balance)))
    const payable = sum(accounts.value.map(({ balance }) => Math.max(0, -balance)))
    return {
      receivable,
      payable,
      net: receivable - payable,
      overdue: sum(accounts.value.map(({ kind, overdue }) => (kind === 'customer' ? overdue : 0))),
    }
  })

  return { filter, search, pageIndex, counts, kpis, ...list }
}
