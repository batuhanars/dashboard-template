import { foldText } from '@/lib/search'
import { CLIENT_SEGMENTS } from '../clients'
import { useBookingStore } from '../store'

const FILTERS = ['all', ...CLIENT_SEGMENTS] as const
export type ClientFilter = (typeof FILTERS)[number]

export function useClientsPage() {
  const { clientSummaries } = storeToRefs(useBookingStore())
  const { param, patch, search, pageIndex } = useListQuery()

  const segment = computed<ClientFilter>({
    get: () => FILTERS.find((filter) => filter === param('segment')) ?? 'all',
    set: (value) => patch({ segment: value === 'all' ? undefined : value, page: undefined }),
  })
  const found = computed(() => {
    const query = foldText(search.value.trim())
    return clientSummaries.value
      .filter(({ name, email, phone }) => foldText(`${name} ${email} ${phone}`).includes(query))
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
  })
  const bySegment = (value: ClientFilter) =>
    value === 'all' ? found.value : found.value.filter((item) => item.segment === value)
  const counts = computed(() => FILTERS.map((value) => ({ value, count: bySegment(value).length })))
  const list = useListRows(
    computed(() => bySegment(segment.value)),
    {
      name: (a, b) => a.name.localeCompare(b.name, 'tr'),
      visits: (a, b) => a.visits - b.visits,
      spent: (a, b) => a.spent - b.spent,
      last: (a, b) => (a.last ?? '').localeCompare(b.last ?? ''),
    },
    pageIndex,
  )

  return { segment, search, pageIndex, counts, ...list }
}
