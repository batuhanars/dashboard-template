import type { Viewing, ViewingDraft } from '../viewings'
import { useRealEstateStore } from '../store'
import { useUndoable } from './useUndoable'

/** Gösterim planlama ve erteleme penceresinin durumu */
export function useViewingEditor() {
  const { t } = useI18n()
  const store = useRealEstateStore()
  const run = useUndoable()

  const open = ref(false)
  const editing = shallowRef<Viewing | null>(null)
  const initial = shallowRef<Partial<ViewingDraft>>({})

  function show(draft: Partial<ViewingDraft>, viewing: Viewing | null) {
    initial.value = draft
    editing.value = viewing
    open.value = true
  }

  function save(draft: ViewingDraft) {
    const name = store.findRequest(draft.requestId)?.name ?? ''
    const id = editing.value?.id
    open.value = false
    run(t(`realestate.toast.${id ? 'viewingMoved' : 'viewingPlanned'}`, { name }), () =>
      store.saveViewing(draft, id),
    )
  }

  return {
    open,
    editing,
    initial,
    save,
    create: (draft: Partial<ViewingDraft> = {}) => show(draft, null),
    reschedule: (viewing: Viewing) => show(viewing, viewing),
  }
}

export type ViewingEditor = ReturnType<typeof useViewingEditor>
