import { foldText } from '@/lib/search'
import { LAB_PANELS, type LabPanel, type LabSummary } from '../labs'
import { useHealthStore } from '../store'
import { useHealthLabels } from './useHealthLabels'

const FILTERS = ['all', 'toReview', 'abnormal', 'pending'] as const
export type LabFilter = (typeof FILTERS)[number]

const matches: Record<LabFilter, (lab: LabSummary) => boolean> = {
  all: () => true,
  toReview: ({ state }) => state === 'toReview',
  abnormal: ({ abnormal }) => abnormal.length > 0,
  pending: ({ state }) => state === 'pending',
}

/** Tahlil listesi: durum, tahlil türü ve arama adreste durur. */
export function useLabsPage() {
  const { labSummaries } = storeToRefs(useHealthStore())
  const { param, patch, filter, search, pageIndex } = useListQuery()
  const { patientName } = useHealthLabels()

  const state = computed<LabFilter>({
    get: () => FILTERS.find((value) => value === param('state')) ?? 'all',
    set: (value) => patch({ state: value === 'all' ? undefined : value, page: undefined }),
  })
  const panelFilter = filter('panel')
  const panel = computed<LabPanel | 'all'>({
    get: () => LAB_PANELS.find((value) => value === panelFilter.value) ?? 'all',
    set: (value) => (panelFilter.value = value === 'all' ? '' : value),
  })

  const found = computed(() => {
    const query = foldText(search.value.trim())
    return labSummaries.value.filter(
      (lab) =>
        (panel.value === 'all' || lab.panel === panel.value) &&
        foldText(`${lab.no} ${patientName(lab.patientId)}`).includes(query),
    )
  })
  const counts = computed(() =>
    FILTERS.map((value) => ({ value, count: found.value.filter(matches[value]).length })),
  )
  const list = useListRows(
    computed(() => found.value.filter(matches[state.value])),
    {
      patient: (a, b) => patientName(a.patientId).localeCompare(patientName(b.patientId), 'tr'),
      orderedAt: (a, b) => a.orderedAt.localeCompare(b.orderedAt),
      result: (a, b) =>
        Number(a.critical) - Number(b.critical) || a.abnormal.length - b.abnormal.length,
    },
    pageIndex,
  )

  return { state, panel, search, pageIndex, counts, ...list }
}
