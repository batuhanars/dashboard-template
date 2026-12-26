import { foldText } from '@/lib/search'
import { matchesOf } from '../requests'
import { useRealEstateStore } from '../store'

const FILTERS = ['sale', 'rent', 'closed'] as const
export type RequestFilter = (typeof FILTERS)[number]

export function useRequestsPage() {
  const store = useRealEstateStore()
  const { param, patch, search } = useListQuery()

  /** Bağlantıyla gelinen talep hangi sekmedeyse o açılır. */
  const linked = computed(() => store.findRequest(param('id')))
  const filter = computed<RequestFilter>({
    get: () => {
      const chosen = FILTERS.find((value) => value === param('tab'))
      if (chosen) return chosen
      if (!linked.value) return 'sale'
      return linked.value.isOpen ? linked.value.purpose : 'closed'
    },
    set: (value) => patch({ tab: value, id: undefined }),
  })

  const found = computed(() => {
    const query = foldText(search.value.trim())
    return store.requests
      .filter(({ name, districts }) => foldText(`${name} ${districts.join(' ')}`).includes(query))
      .map((request) => ({ ...request, matches: matchesOf(request, store.listings) }))
  })
  const byFilter = (value: RequestFilter) =>
    found.value.filter(({ isOpen, purpose }) =>
      value === 'closed' ? !isOpen : isOpen && purpose === value,
    )
  const requests = computed(() => byFilter(filter.value))

  return {
    filter,
    search,
    requests,
    counts: computed(() => FILTERS.map((value) => ({ value, count: byFilter(value).length }))),
    /** Seçim yoksa geniş ekranda ilk talep görünür, telefonda liste. */
    isPicked: computed(() => requests.value.some(({ id }) => id === param('id'))),
    selected: computed(
      () => requests.value.find(({ id }) => id === param('id')) ?? requests.value[0],
    ),
    select: (id: string | undefined, tab = filter.value) => patch({ id, tab }),
  }
}

export type RequestSummary = ReturnType<typeof useRequestsPage>['requests']['value'][number]
