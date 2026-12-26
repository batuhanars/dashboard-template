import dayjs from 'dayjs'
import { toast } from 'vue-sonner'
import type { Deal, DealDraft, DealStage } from '../deals'
import { useCrmStore } from '../store'

const DEFAULT_CLOSE_DAYS = 30

/** Fırsat açma ve düzenleme; bütün sayfalar aynı formu kullanır. */
export function useDealEditor() {
  const { t } = useI18n()
  const store = useCrmStore()

  const open = ref(false)
  const editing = shallowRef<Deal | null>(null)
  const emptyDraft = (preset: Partial<DealDraft> = {}): DealDraft => ({
    companyId: '',
    product: 'license',
    value: 0,
    stage: 'lead',
    ownerId: store.reps[0]?.id ?? '',
    expectedClose: dayjs(store.today).add(DEFAULT_CLOSE_DAYS, 'day').format('YYYY-MM-DD'),
    lossReason: null,
    nextStep: null,
    note: '',
    ...preset,
  })
  const draft = shallowRef<DealDraft>(emptyDraft())

  function create(preset?: { stage?: DealStage; ownerId?: string; companyId?: string }) {
    editing.value = null
    draft.value = emptyDraft(preset)
    open.value = true
  }

  function edit(id: string) {
    const deal = store.find(id)
    if (!deal) return
    editing.value = deal
    draft.value = { ...deal, companyId: deal.company.id }
    open.value = true
  }

  function save(values: DealDraft) {
    if (editing.value) store.edit(editing.value.id, values)
    else store.add(values)
    open.value = false
    toast.success(t(editing.value ? 'crm.toast.updated' : 'crm.toast.added'))
  }

  return { open, editing, draft, create, edit, save }
}

export type DealEditor = ReturnType<typeof useDealEditor>
