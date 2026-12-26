import dayjs from 'dayjs'
import { foldText } from '@/lib/search'
import { successRate } from '../deliveries'
import { useCargoStore } from '../store'

const MONTH = 30
const FILTERS = ['all', 'busy', 'free'] as const
export type CourierFilter = (typeof FILTERS)[number]

export function useCouriersPage() {
  const store = useCargoStore()
  const { param, patch, filter: queryFilter, search, pageIndex } = useListQuery()
  const branch = queryFilter('branch')

  const filter = computed<CourierFilter>({
    get: () => FILTERS.find((value) => value === param('state')) ?? 'all',
    set: (value) => patch({ state: value === 'all' ? undefined : value, page: undefined }),
  })
  const today = computed(() => dayjs(store.now).startOf('day'))

  const couriers = computed(() => {
    const todayStart = today.value.toISOString()
    const monthStart = today.value.subtract(MONTH, 'day').toISOString()
    return store.couriers.map((courier) => {
      const own = store.deliveries.filter(({ courierId }) => courierId === courier.id)
      const recent = own.filter(({ outAt }) => outAt >= monthStart)
      const todays = own.filter(({ outAt }) => outAt >= todayStart)
      return {
        ...courier,
        branch: store.branchName(courier.branchId),
        total: todays.length,
        done: todays.filter(({ result }) => result).length,
        pending: store.loads.get(courier.id) ?? 0,
        delivered: recent.filter(({ result }) => result === 'delivered').length,
        success: successRate(recent),
      }
    })
  })

  const kpis = computed(() => {
    const todayStart = today.value.toISOString()
    const monthStart = today.value.subtract(MONTH, 'day').toISOString()
    const recent = store.deliveries.filter(({ outAt }) => outAt >= monthStart)
    // Bir gönderinin ilk denemesi, listede o gönderiden ilk gelendir
    const firsts = recent.filter(
      ({ shipment }, i) => i === 0 || recent[i - 1]?.shipment.no !== shipment.no,
    )
    return {
      busy: `${couriers.value.filter(({ pending }) => pending).length} / ${couriers.value.length}`,
      pending: couriers.value.reduce((sum, { pending }) => sum + pending, 0),
      delivered: store.deliveries.filter(
        ({ result, resultAt }) => result === 'delivered' && (resultAt ?? '') >= todayStart,
      ).length,
      success: successRate(firsts) ?? 0,
    }
  })

  const found = computed(() => {
    const query = foldText(search.value.trim())
    return couriers.value.filter(
      ({ name, branchId }) =>
        foldText(name).includes(query) && (!branch.value || branchId === branch.value),
    )
  })
  function byFilter(value: CourierFilter) {
    if (value === 'all') return found.value
    return found.value.filter(({ pending }) => (value === 'busy' ? pending > 0 : !pending))
  }
  const list = useListRows(
    computed(() => byFilter(filter.value)),
    {
      name: (a, b) => a.name.localeCompare(b.name, 'tr'),
      pending: (a, b) => a.pending - b.pending,
      delivered: (a, b) => a.delivered - b.delivered,
      success: (a, b) => (a.success ?? 0) - (b.success ?? 0),
    },
    pageIndex,
  )

  return {
    filter,
    branch,
    search,
    pageIndex,
    kpis,
    counts: computed(() => FILTERS.map((value) => ({ value, count: byFilter(value).length }))),
    ...list,
  }
}

export type CourierRow = ReturnType<typeof useCouriersPage>['rows']['value'][number]
