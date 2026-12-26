import type { Phase, PhaseId } from '../projects'
import { useProjectsStore } from '../store'
import { useUndoable } from './useUndoable'

/** Zaman çizelgesinde tıklanan aşamanın tarih penceresi */
export function usePhaseEditor() {
  const { t } = useI18n()
  const store = useProjectsStore()
  const run = useUndoable()
  const open = ref(false)
  const target = shallowRef<{ projectId: string; phase: Phase } | null>(null)

  function edit(projectId: string, phaseId: PhaseId) {
    const phase = store.findProject(projectId)?.phases.find(({ id }) => id === phaseId)
    if (!phase) return
    target.value = { projectId, phase }
    open.value = true
  }
  function save(phase: Phase, withNext: boolean) {
    const projectId = target.value?.projectId
    open.value = false
    if (!projectId) return
    run(t('projects.toast.phaseSaved', { phase: t(`projects.phase.${phase.id}`) }), () =>
      store.savePhase(projectId, phase, withNext),
    )
  }

  return {
    open,
    target,
    projectName: computed(() => store.findProject(target.value?.projectId ?? '')?.name ?? ''),
    edit,
    save,
  }
}

export type PhaseEditor = ReturnType<typeof usePhaseEditor>
