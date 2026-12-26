import { foldText } from '@/lib/search'
import { SEGMENTS } from '../customers'
import { useCrmStore } from '../store'

const FILTERS = ['all', ...SEGMENTS] as const
export type CustomerFilter = (typeof FILTERS)[number]

export function useCustomersPage() {
  const { t } = useI18n()
  const { customers } = storeToRefs(useCrmStore())
  const { param, patch, search, pageIndex } = useListQuery()

  const segment = computed<CustomerFilter>({
    get: () => FILTERS.find((filter) => filter === param('segment')) ?? 'all',
    set: (value) => patch({ segment: value === 'all' ? undefined : value, page: undefined }),
  })
  const found = computed(() => {
    const query = foldText(search.value.trim())
    return customers.value
      .filter(({ name, sector, contact }) =>
        foldText(`${name} ${contact.name} ${t(`crm.sector.${sector}`)}`).includes(query),
      )
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
  })
  const bySegment = (value: CustomerFilter) =>
    value === 'all' ? found.value : found.value.filter((item) => item.segment === value)
  const counts = computed(() => FILTERS.map((value) => ({ value, count: bySegment(value).length })))
  const list = useListRows(
    computed(() => bySegment(segment.value)),
    {
      name: (a, b) => a.name.localeCompare(b.name, 'tr'),
      open: (a, b) => a.openValue - b.openValue,
      won: (a, b) => a.wonValue - b.wonValue,
      lastWin: (a, b) => (a.lastWin ?? '').localeCompare(b.lastWin ?? ''),
    },
    pageIndex,
  )

  return { segment, search, pageIndex, counts, ...list }
}
