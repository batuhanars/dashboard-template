import { toast } from 'vue-sonner'
import type { LabPanel } from '../labs'
import type { PatientDraft } from '../patients'
import { useHealthStore } from '../store'

/** Adresteki hastanın dosyası ve dosyadan yapılan işler. */
export function usePatientFile() {
  const { t } = useI18n()
  const route = useRoute()
  const store = useHealthStore()
  const editing = ref(false)
  const checkingIn = ref(false)

  const patient = computed(() => store.findPatient(String(route.params.id)))
  const latestLab = computed(() => patient.value?.labs.find(({ resultAt }) => resultAt))
  const allergyText = computed(() =>
    (patient.value?.allergies ?? []).map((id) => t(`health.allergy.${id}`)).join(', '),
  )

  function save(draft: PatientDraft) {
    if (!patient.value) return
    store.updatePatient(patient.value.id, draft)
    editing.value = false
    toast.success(t('health.toast.patientUpdated'))
  }

  /** Hasta içerideyse istek o muayeneye bağlanır. */
  function orderLab(panel: LabPanel) {
    if (!patient.value) return
    const { id, name, open, last } = patient.value
    const report = store.orderLab({
      patientId: id,
      doctorId: open?.doctorId ?? last?.doctorId ?? store.doctors[0]?.id ?? '',
      visitId: open?.id ?? null,
      panel,
    })
    toast.success(t('health.toast.labOrdered', { name, panel: t(`health.panel.${panel}`) }), {
      action: { label: t('common.undo'), onClick: () => store.cancelLab(report.id) },
    })
  }

  return { patient, latestLab, allergyText, editing, checkingIn, save, orderLab }
}
