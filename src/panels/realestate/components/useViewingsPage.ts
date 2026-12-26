import { toDateKey } from '@/lib/calendar'
import { useRealEstateStore } from '../store'
import type { Viewing } from '../viewings'

const FILTERS = ['upcoming', 'awaiting', 'past'] as const
export type ViewingFilter = (typeof FILTERS)[number]

export function useViewingsPage() {
  const store = useRealEstateStore()
  const { param, patch } = useListQuery()

  const filter = computed<ViewingFilter>({
    get: () => FILTERS.find((value) => value === param('tab')) ?? 'upcoming',
    set: (value) => patch({ tab: value === 'upcoming' ? undefined : value }),
  })
  const agent = computed({
    get: () => store.agents.find(({ id }) => id === param('agent'))?.id ?? 'all',
    set: (value) => patch({ agent: value === 'all' ? undefined : value }),
  })

  function filterOf({ outcome, at }: Viewing): ViewingFilter {
    if (outcome) return 'past'
    return at < store.now ? 'awaiting' : 'upcoming'
  }
  const found = computed(() =>
    store.viewings.filter(({ agentId }) => agent.value === 'all' || agentId === agent.value),
  )
  const byFilter = (value: ViewingFilter) =>
    found.value.filter((viewing) => filterOf(viewing) === value)

  /** Gün gün; geçmişte en yeni gün üstte. */
  const days = computed(() => {
    const items = byFilter(filter.value)
    const ordered = filter.value === 'past' ? [...items].reverse() : items
    const keys = [...new Set(ordered.map(({ at }) => toDateKey(new Date(at))))]
    return keys.map((date) => ({
      date,
      viewings: ordered.filter(({ at }) => toDateKey(new Date(at)) === date),
    }))
  })

  return {
    filter,
    agent,
    days,
    counts: computed(() => FILTERS.map((value) => ({ value, count: byFilter(value).length }))),
  }
}
