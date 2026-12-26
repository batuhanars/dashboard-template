import { foldText } from '@/lib/search'
import { CUSTOMER_SEGMENTS, type CustomerSegment } from '../customers'
import { useEcommerceStore } from '../store'

export type CustomerFilter = CustomerSegment | 'all'
const FILTERS: CustomerFilter[] = ['all', ...CUSTOMER_SEGMENTS]

export function useCustomersPage() {
  const { customers } = storeToRefs(useEcommerceStore())
  const { param, patch, search, pageIndex } = useListQuery()

  const segment = computed<CustomerFilter>({
    get: () => FILTERS.find((filter) => filter === param('segment')) ?? 'all',
    set: (value) => patch({ segment: value === 'all' ? undefined : value, page: undefined }),
  })
  const province = computed<number | null>({
    get: () => Number(param('province')) || null,
    set: (value) => patch({ province: value ? String(value) : undefined, page: undefined }),
  })

  const found = computed(() => {
    const query = foldText(search.value.trim())
    return customers.value.filter(
      (customer) =>
        (!province.value || customer.province === province.value) &&
        foldText(`${customer.name} ${customer.email}`).includes(query),
    )
  })
  const bySegment = (value: CustomerFilter) =>
    value === 'all' ? found.value : found.value.filter((item) => item.segment === value)
  const counts = computed(() => FILTERS.map((value) => ({ value, count: bySegment(value).length })))
  const list = useListRows(
    computed(() => bySegment(segment.value)),
    {
      name: (a, b) => a.name.localeCompare(b.name, 'tr'),
      orders: (a, b) => a.orders.length - b.orders.length,
      spent: (a, b) => a.spent - b.spent,
      last: (a, b) => a.lastOrderAt.localeCompare(b.lastOrderAt),
    },
    pageIndex,
  )

  return { segment, province, search, pageIndex, counts, ...list }
}
