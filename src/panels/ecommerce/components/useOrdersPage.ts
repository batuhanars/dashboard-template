import type { SortingState } from '@tanstack/vue-table'
import type { DateRange } from '@/lib/date-range'
import { foldText } from '@/lib/search'
import { ORDER_STATUSES, orderTotal, type Order, type OrderStatus } from '../orders'
import { ordersIn, periodOf } from '../sales'
import { useEcommerceStore } from '../store'

const PAGE_SIZE = 10
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/

export type OrderFilter = OrderStatus | 'all'
const FILTERS: OrderFilter[] = ['all', ...ORDER_STATUSES]

const comparators: Record<string, (a: Order, b: Order) => number> = {
  no: (a, b) => a.no - b.no,
  customer: (a, b) => a.customer.name.localeCompare(b.customer.name, 'tr'),
  total: (a, b) => orderTotal(a) - orderTotal(b),
}

/** Sipariş listesi. Süzgeçler adreste durur: detaydan geri dönünce liste kaldığı gibi açılır. */
export function useOrdersPage() {
  const route = useRoute()
  const router = useRouter()
  const { orders } = storeToRefs(useEcommerceStore())
  const sorting = ref<SortingState>([])

  const param = (name: string) => {
    const value = route.query[name]
    return typeof value === 'string' ? value : ''
  }
  function patch(changes: Record<string, string | undefined>) {
    return router.replace({ query: { ...route.query, ...changes } })
  }

  const status = computed<OrderFilter>({
    get: () => FILTERS.find((filter) => filter === param('status')) ?? 'all',
    set: (value) => patch({ status: value === 'all' ? undefined : value, page: undefined }),
  })
  const range = computed<DateRange | null>({
    get: () => {
      const [from, to] = [param('from'), param('to')]
      return ISO_DAY.test(from) && ISO_DAY.test(to) ? { from, to } : null
    },
    set: (value) => patch({ from: value?.from, to: value?.to, page: undefined }),
  })
  const search = computed({
    get: () => param('q'),
    set: (value) => patch({ q: value || undefined, page: undefined }),
  })
  const pageIndex = computed({
    get: () => Math.max(0, (Number.parseInt(param('page')) || 1) - 1),
    set: (value) => patch({ page: value ? String(value + 1) : undefined }),
  })

  const found = computed(() => {
    const query = foldText(search.value.trim().replace(/^#/, ''))
    const inRange = range.value ? ordersIn(orders.value, periodOf(range.value)) : orders.value
    return inRange.filter(
      ({ no, customer }) => String(no).includes(query) || foldText(customer.name).includes(query),
    )
  })
  const byStatus = (value: OrderFilter) =>
    value === 'all' ? found.value : found.value.filter((order) => order.status === value)

  // Sayılar arama ve tarihi izler: hangi sekmede sonuç olduğu görünür
  const counts = computed(() => FILTERS.map((value) => ({ value, count: byStatus(value).length })))
  const sorted = computed(() => {
    const rows = byStatus(status.value)
    const [sort] = sorting.value
    const compare = sort && comparators[sort.id]
    if (!compare) return rows
    const direction = sort.desc ? -1 : 1
    return [...rows].sort((a, b) => direction * compare(a, b))
  })

  return {
    status,
    range,
    search,
    sorting,
    pageIndex,
    counts,
    pageCount: computed(() => Math.ceil(sorted.value.length / PAGE_SIZE)),
    rows: computed(() =>
      sorted.value.slice(pageIndex.value * PAGE_SIZE, (pageIndex.value + 1) * PAGE_SIZE),
    ),
  }
}
