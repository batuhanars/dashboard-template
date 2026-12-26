import dayjs from 'dayjs'
import { sumBy } from '@/lib/period'
import { foldText } from '@/lib/search'
import { MENU_CATEGORIES } from '../menu'
import { useRestaurantStore } from '../store'

const SALES_DAYS = 7
const FILTERS = ['all', ...MENU_CATEGORIES, 'soldOut'] as const
export type MenuFilter = (typeof FILTERS)[number]

export function useMenuPage() {
  const store = useRestaurantStore()
  const { param, patch, search, pageIndex } = useListQuery()

  const filter = computed<MenuFilter>({
    get: () => FILTERS.find((value) => value === param('category')) ?? 'all',
    set: (value) => patch({ category: value === 'all' ? undefined : value, page: undefined }),
  })
  const sold = computed(() => {
    const since = dayjs(store.now)
      .startOf('day')
      .subtract(SALES_DAYS - 1, 'day')
      .toISOString()
    const recent = [...store.history, ...store.orders].filter(
      ({ createdAt, status }) => createdAt >= since && status !== 'cancelled',
    )
    const lines = recent.flatMap((order) => order.lines)
    const totals = sumBy(lines.map(({ itemId, quantity }) => [itemId, quantity] as const))
    return new Map(totals.map(({ id, value }) => [id, value]))
  })
  const found = computed(() => {
    const query = foldText(search.value.trim())
    return store.menu
      .filter(({ name }) => foldText(name).includes(query))
      .map((item) => ({ ...item, sold: sold.value.get(item.id) ?? 0 }))
      .sort((a, b) => MENU_CATEGORIES.indexOf(a.category) - MENU_CATEGORIES.indexOf(b.category))
  })
  function byFilter(value: MenuFilter) {
    if (value === 'all') return found.value
    if (value === 'soldOut') return found.value.filter(({ available }) => !available)
    return found.value.filter(({ category }) => category === value)
  }
  const list = useListRows(
    computed(() => byFilter(filter.value)),
    {
      name: (a, b) => a.name.localeCompare(b.name, 'tr'),
      prep: (a, b) => a.prepMinutes - b.prepMinutes,
      sold: (a, b) => a.sold - b.sold,
      price: (a, b) => a.price - b.price,
    },
    pageIndex,
  )

  return {
    filter,
    search,
    pageIndex,
    counts: computed(() => FILTERS.map((value) => ({ value, count: byFilter(value).length }))),
    ...list,
  }
}

export type MenuRow = ReturnType<typeof useMenuPage>['rows']['value'][number]
