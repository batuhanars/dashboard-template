import { periodOf } from '@/lib/period'
import { foldText } from '@/lib/search'
import {
  SHIPMENT_STATUSES,
  acceptedAt,
  isLate,
  statusOf,
  type Shipment,
  type ShipmentStatus,
} from '../shipments'
import { useCargoStore } from '../store'

export type ShipmentFilter = ShipmentStatus | 'all' | 'late'
const FILTERS: ShipmentFilter[] = ['all', ...SHIPMENT_STATUSES, 'late']

export function useShipmentsPage() {
  const store = useCargoStore()
  const { param, patch, filter: queryFilter, search, range, pageIndex } = useListQuery()
  const branch = queryFilter('branch')

  const filter = computed<ShipmentFilter>({
    get: () => FILTERS.find((value) => value === param('status')) ?? 'all',
    set: (value) => patch({ status: value === 'all' ? undefined : value, page: undefined }),
  })

  const found = computed(() => {
    const query = foldText(search.value.trim())
    const digits = query.replace(/\s/g, '')
    const period = range.value && periodOf(range.value)
    const isInRange = (shipment: Shipment) => {
      if (!period) return true
      const at = acceptedAt(shipment)
      return at >= period.start.toISOString() && at < period.end.toISOString()
    }
    return store.shipments.filter(
      (shipment) =>
        isInRange(shipment) &&
        (!branch.value || [shipment.fromId, shipment.toId].includes(branch.value)) &&
        (shipment.no.includes(digits) ||
          foldText(shipment.sender.name).includes(query) ||
          foldText(shipment.recipient.name).includes(query)),
    )
  })
  function byFilter(value: ShipmentFilter) {
    if (value === 'all') return found.value
    if (value === 'late') return found.value.filter((shipment) => isLate(shipment, store.now))
    return found.value.filter((shipment) => statusOf(shipment) === value)
  }
  const list = useListRows(
    computed(() => byFilter(filter.value)),
    {
      recipient: (a, b) => a.recipient.name.localeCompare(b.recipient.name, 'tr'),
      promised: (a, b) => a.promisedAt.localeCompare(b.promisedAt),
      price: (a, b) => a.price - b.price,
    },
    pageIndex,
  )

  return {
    filter,
    search,
    range,
    branch,
    pageIndex,
    counts: computed(() => FILTERS.map((value) => ({ value, count: byFilter(value).length }))),
    ...list,
  }
}
