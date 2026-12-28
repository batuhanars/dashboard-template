import { foldText } from '@/lib/search'
import type { PatientSummary } from '../patients'
import { useHealthStore } from '../store'

const FILTERS = ['all', 'here', 'chronic', 'allergic', 'attention'] as const
export type PatientFilter = (typeof FILTERS)[number]

const matches: Record<PatientFilter, (patient: PatientSummary) => boolean> = {
  all: () => true,
  here: ({ open }) => open !== null,
  chronic: ({ conditions }) => conditions.length > 0,
  allergic: ({ allergies }) => allergies.length > 0,
  attention: ({ needsAttention }) => needsAttention,
}

/** Hasta listesi: grup ve arama adreste durur. */
export function usePatientsPage() {
  const { patientSummaries } = storeToRefs(useHealthStore())
  const { param, patch, search, pageIndex } = useListQuery()

  const group = computed<PatientFilter>({
    get: () => FILTERS.find((value) => value === param('group')) ?? 'all',
    set: (value) => patch({ group: value === 'all' ? undefined : value, page: undefined }),
  })
  const found = computed(() => {
    const query = foldText(search.value.trim())
    return patientSummaries.value
      .filter(({ name, phone, email }) => foldText(`${name} ${phone} ${email}`).includes(query))
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
  })
  const counts = computed(() =>
    FILTERS.map((value) => ({ value, count: found.value.filter(matches[value]).length })),
  )
  const list = useListRows(
    computed(() => found.value.filter(matches[group.value])),
    {
      name: (a, b) => a.name.localeCompare(b.name, 'tr'),
      age: (a, b) => a.age - b.age,
      visits: (a, b) => a.visits.length - b.visits.length,
      last: (a, b) => (a.last?.arrivedAt ?? '').localeCompare(b.last?.arrivedAt ?? ''),
    },
    pageIndex,
  )

  return { group, search, pageIndex, counts, ...list }
}
