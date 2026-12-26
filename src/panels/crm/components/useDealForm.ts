import {
  isOpenStage,
  type DealDraft,
  type DealStage,
  type LossReason,
  type StepType,
} from '../deals'
import { useCrmStore } from '../store'

/** Binlik ayırıcı ve kuruş yok: 45000 */
const VALUE = /^\d{1,9}$/
export type StepChoice = StepType | 'none'

export function useDealForm(initial: DealDraft, onSave: (draft: DealDraft) => void) {
  const { t } = useI18n()
  const store = useCrmStore()

  const fields = {
    companyId: ref<string | null>(initial.companyId || null),
    product: ref(initial.product),
    value: ref(initial.value ? String(initial.value) : ''),
    stage: ref<DealStage>(initial.stage),
    lossReason: ref<LossReason | undefined>(initial.lossReason ?? undefined),
    ownerId: ref(initial.ownerId),
    expectedClose: ref<string | null>(initial.expectedClose),
    stepType: ref<StepChoice>(initial.nextStep?.type ?? 'none'),
    stepDate: ref<string | null>(initial.nextStep?.date ?? store.today),
    note: ref(initial.note),
  }
  const isOpen = computed(() => isOpenStage(fields.stage.value))

  const submitted = ref(false)
  const amount = computed(() => {
    const text = fields.value.value.replace(/[.\s]/g, '')
    return VALUE.test(text) ? Number(text) : 0
  })
  const problems = computed(() => ({
    companyId: fields.companyId.value ? '' : t('validation.required'),
    value: amount.value ? '' : t('crm.form.invalidValue'),
    lossReason:
      fields.stage.value === 'lost' && !fields.lossReason.value ? t('validation.required') : '',
  }))
  const errors = computed(() =>
    submitted.value ? problems.value : { companyId: '', value: '', lossReason: '' },
  )

  function submit() {
    submitted.value = true
    const { companyId, expectedClose, stepType, stepDate } = fields
    if (Object.values(problems.value).some(Boolean) || !companyId.value || !expectedClose.value)
      return
    onSave({
      companyId: companyId.value,
      product: fields.product.value,
      value: amount.value,
      stage: fields.stage.value,
      lossReason: fields.stage.value === 'lost' ? (fields.lossReason.value ?? null) : null,
      ownerId: fields.ownerId.value,
      expectedClose: expectedClose.value,
      nextStep:
        isOpen.value && stepType.value !== 'none' && stepDate.value
          ? { type: stepType.value, date: stepDate.value }
          : null,
      note: fields.note.value.trim(),
    })
  }

  return { fields, errors, isOpen, submit }
}
