import type { DateRange } from '@/lib/date-range'
import { foldText } from '@/lib/search'
import { periodOf } from '@/lib/period'
import { ORDER_STATUSES, orderTotal, type OrderStatus } from '../orders'
import { ordersIn } from '../sales'
import { useEcommerceStore } from '../store'

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/

export type OrderFilter = OrderStatus | 'all'
const FILTERS: OrderFilter[] = ['all', ...ORDER_STATUSES]

export function useOrdersPage() {
  const { orders } = storeToRefs(useEcommerceStore())
  const { param, patch, search, pageIndex } = useListQuery()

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
  const list = useListRows(
    computed(() => byStatus(status.value)),
    {
      no: (a, b) => a.no - b.no,
      customer: (a, b) => a.customer.name.localeCompare(b.customer.name, 'tr'),
      total: (a, b) => orderTotal(a) - orderTotal(b),
    },
    pageIndex,
  )

  return { status, range, search, pageIndex, counts, ...list }
}
