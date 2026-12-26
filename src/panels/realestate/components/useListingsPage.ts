import { foldText } from '@/lib/search'
import { KINDS, type Kind, type Listing } from '../listings'
import { useRealEstateStore } from '../store'

const FILTERS = ['sale', 'rent', 'reserved', 'closed'] as const
export type ListingFilter = (typeof FILTERS)[number]
export const SORTS = ['newest', 'cheapest', 'priciest', 'largest'] as const
export type ListingSort = (typeof SORTS)[number]
const PAGE_SIZE = 12

const comparators: Record<ListingSort, (a: Listing, b: Listing) => number> = {
  newest: (a, b) => (b.closedAt ?? b.listedAt).localeCompare(a.closedAt ?? a.listedAt),
  cheapest: (a, b) => a.price - b.price,
  priciest: (a, b) => b.price - a.price,
  largest: (a, b) => b.area - a.area,
}

export function useListingsPage() {
  const store = useRealEstateStore()
  const { param, patch, search, filter: queryFilter } = useListQuery()

  const filter = computed<ListingFilter>({
    get: () => FILTERS.find((value) => value === param('tab')) ?? 'sale',
    set: (value) => patch({ tab: value === 'sale' ? undefined : value }),
  })
  const kind = computed<Kind | 'all'>({
    get: () => KINDS.find((value) => value === param('kind')) ?? 'all',
    set: (value) => patch({ kind: value === 'all' ? undefined : value }),
  })
  const districtQuery = queryFilter('district')
  const district = computed({
    get: () => districtQuery.value || 'all',
    set: (value) => (districtQuery.value = value === 'all' ? '' : value),
  })
  const sort = computed<ListingSort>({
    get: () => SORTS.find((value) => value === param('sort')) ?? 'newest',
    set: (value) => patch({ sort: value === 'newest' ? undefined : value }),
  })

  const found = computed(() => {
    const query = foldText(search.value.trim().replace(/^#/, ''))
    return store.listings.filter(
      (listing) =>
        (kind.value === 'all' || listing.kind === kind.value) &&
        (district.value === 'all' || listing.district === district.value) &&
        foldText(`${listing.title} ${listing.district} ${listing.no}`).includes(query),
    )
  })
  function byFilter(value: ListingFilter) {
    if (value === 'reserved' || value === 'closed') {
      return found.value.filter(({ status }) => status === value)
    }
    return found.value.filter(({ status, purpose }) => status === 'active' && purpose === value)
  }
  const sorted = computed(() => [...byFilter(filter.value)].sort(comparators[sort.value]))

  const limit = ref(PAGE_SIZE)
  watch([filter, kind, district, sort, search], () => (limit.value = PAGE_SIZE))

  return {
    filter,
    kind,
    district,
    sort,
    search,
    counts: computed(() => FILTERS.map((value) => ({ value, count: byFilter(value).length }))),
    listings: computed(() => sorted.value.slice(0, limit.value)),
    remaining: computed(() => Math.max(0, sorted.value.length - limit.value)),
    showMore: () => (limit.value += PAGE_SIZE),
    clear: () => patch({ q: undefined, kind: undefined, district: undefined }),
  }
}
