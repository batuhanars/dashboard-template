import type { PatientSummary } from '../patients'
import { allergyConflicts, type PrescriptionDraft, type PrescriptionItem } from '../prescriptions'
import { useHealthStore } from '../store'

const DEFAULT_DAYS = 7

export interface DrugRow extends Omit<PrescriptionItem, 'drugId' | 'days'> {
  id: string
  drugId: string | null
  days: number | null
}

const createRow = (): DrugRow => ({
  id: crypto.randomUUID(),
  drugId: null,
  dose: 1,
  timesPerDay: 2,
  days: DEFAULT_DAYS,
  timing: 'afterMeal',
})

/** Reçete formu: alerjiyle çakışan ilaç işaretlenir, kaydederken ayrıca onay istenir. */
export function usePrescriptionForm(
  patient: PatientSummary,
  onSave: (draft: PrescriptionDraft) => void,
) {
  const { t } = useI18n()
  const { confirm } = useConfirm()
  const store = useHealthStore()

  const rows = ref<DrugRow[]>([createRow()])
  const doctorId = ref(
    patient.open?.doctorId ?? patient.last?.doctorId ?? store.doctors[0]?.id ?? '',
  )
  const note = ref('')
  const submitted = ref(false)

  const conflictsOf = ({ drugId }: DrugRow) => {
    const drug = drugId ? store.findDrug(drugId) : undefined
    return drug ? allergyConflicts(drug, patient.allergies) : []
  }
  /** Aynı ilaç bu reçetede ikinci kez seçildi. */
  const isRepeated = ({ id, drugId }: DrugRow) =>
    drugId !== null && rows.value.find((row) => row.drugId === drugId)?.id !== id
  /** Hastanın elinde zaten olan ilaç; engel değildir. */
  const currentUse = ({ drugId }: DrugRow) => patient.drugs.find((drug) => drug.drugId === drugId)

  const conflicts = computed(() =>
    rows.value.flatMap((row) =>
      conflictsOf(row).length ? [store.findDrug(row.drugId ?? '')?.name ?? ''] : [],
    ),
  )
  const items = computed(() =>
    rows.value.flatMap(({ drugId, days, dose, timesPerDay, timing }): PrescriptionItem[] =>
      drugId && days ? [{ drugId, days, dose, timesPerDay, timing }] : [],
    ),
  )

  async function submit() {
    submitted.value = true
    if (items.value.length !== rows.value.length || rows.value.some(isRepeated)) return
    const isApproved =
      !conflicts.value.length ||
      (await confirm({
        title: t('health.prescription.conflictTitle'),
        description: t('health.prescription.conflictDesc', {
          name: patient.name,
          drugs: conflicts.value.join(', '),
        }),
        confirmLabel: t('health.prescription.conflictConfirm'),
        cancelLabel: t('health.prescription.conflictCancel'),
        variant: 'destructive',
      }))
    if (!isApproved) return
    onSave({
      patientId: patient.id,
      doctorId: doctorId.value,
      items: items.value,
      note: note.value.trim(),
    })
  }

  return { rows, doctorId, note, submitted, createRow, conflictsOf, isRepeated, currentUse, submit }
}
