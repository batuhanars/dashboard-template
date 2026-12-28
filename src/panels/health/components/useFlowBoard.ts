import { foldText } from '@/lib/search'
import { useHealthStore } from '../store'
import { FLOW_STAGES, minutesBetween, stageDotClass, type FlowStage, type Visit } from '../visits'
import { useFlowActions } from './useFlowActions'
import { useHealthLabels } from './useHealthLabels'

/** Muayenesi bitenler panoda bu kadar dakika kalır. */
export const DONE_MINUTES = 60

/** Hasta akışı panosu: süzgeçler adreste durur. */
export function useFlowBoard() {
  const { t } = useI18n()
  const store = useHealthStore()
  const { filter, search } = useListQuery()
  const { patientName } = useHealthLabels()
  const actions = useFlowActions()

  const doctorFilter = filter('doctor')
  const doctorId = computed<string | null>({
    get: () => store.findDoctor(doctorFilter.value)?.id ?? null,
    set: (value) => (doctorFilter.value = value ?? ''),
  })
  const draggingId = ref<string | null>(null)
  /** Ekran okuyucuya taşıma sonucunu bildirir. */
  const announcement = ref('')

  function isOnBoard({ status, doneAt }: Visit): boolean {
    if (status === 'left') return false
    return !doneAt || minutesBetween(doneAt, store.now) < DONE_MINUTES
  }
  const visible = computed(() => {
    const query = foldText(search.value.trim())
    return store.visits.filter(
      (visit) =>
        isOnBoard(visit) &&
        (!doctorId.value || visit.doctorId === doctorId.value) &&
        foldText(
          `#${visit.no} ${patientName(visit.patientId)} ${t(`health.complaint.${visit.complaint}`)}`,
        ).includes(query),
    )
  })
  const columns = computed(() =>
    FLOW_STAGES.map((stage) => ({
      id: stage,
      label: t(`health.stage.${stage}`),
      dotClass: stageDotClass[stage],
      cards: visible.value.filter(({ status }) => status === stage),
    })),
  )

  function move(id: string, stage: FlowStage, beforeId: string | null) {
    const visit = store.findVisit(id)
    if (!visit || !actions.move(visit, stage, beforeId)) return
    announcement.value = t('kanban.moved', {
      title: patientName(visit.patientId),
      column: t(`health.stage.${stage}`),
    })
  }

  return { search, doctorId, draggingId, announcement, columns, move, leave: actions.leave }
}
