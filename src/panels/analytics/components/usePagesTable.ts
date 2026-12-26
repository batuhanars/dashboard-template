import { foldText } from '@/lib/search'
import { STEPS, type Step } from '../sessions'
import { pageRows, type PageRow } from '../stats'
import { useAnalyticsStore } from '../store'
import { changePct } from '@/lib/period'

const FILTERS = ['all', 'content', 'product', 'order'] as const
export type PageFilter = (typeof FILTERS)[number]
const filterSteps: Record<PageFilter, readonly Step[]> = {
  all: STEPS,
  content: ['visit'],
  product: ['product'],
  order: ['cart', 'checkout', 'purchase'],
}
export type PageTableRow = PageRow & { change?: number }

export function usePagesTable() {
  const store = useAnalyticsStore()
  const { param, patch, search, pageIndex } = useListQuery()

  const filter = computed<PageFilter>({
    get: () => FILTERS.find((value) => value === param('tab')) ?? 'all',
    set: (value) => patch({ tab: value === 'all' ? undefined : value, page: undefined }),
  })
  const rowsWithChange = computed((): PageTableRow[] => {
    const before = store.previous && pageRows(store.previous, store.pages)
    return pageRows(store.current, store.pages)
      .map((row) => {
        const old = before?.find(({ id }) => id === row.id)
        return { ...row, change: old && changePct(row.views, old.views) }
      })
      .sort((a, b) => b.views - a.views)
  })
  const found = computed(() => {
    const query = foldText(search.value.trim())
    return rowsWithChange.value.filter(({ title, path }) =>
      foldText(`${title} ${path}`).includes(query),
    )
  })
  const byFilter = (value: PageFilter) =>
    found.value.filter(({ step }) => filterSteps[value].includes(step))
  const items = computed(() => byFilter(filter.value))

  return {
    filter,
    search,
    pageIndex,
    counts: computed(() => FILTERS.map((value) => ({ value, count: byFilter(value).length }))),
    ...useListRows(
      items,
      {
        views: (a, b) => a.views - b.views,
        change: (a, b) => (a.change ?? 0) - (b.change ?? 0),
        sessions: (a, b) => a.sessions - b.sessions,
        time: (a, b) => a.time - b.time,
        exitRate: (a, b) => a.exitRate - b.exitRate,
      },
      pageIndex,
    ),
  }
}
