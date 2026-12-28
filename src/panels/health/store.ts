import { toDateKey } from '@/lib/calendar'
import { moveCard } from '@/lib/kanban'
import { drugs, doctors, labTests } from './data/catalog'
import { createLabs, FIRST_LAB_NO } from './data/labs'
import { createPatients } from './data/patients'
import { createPrescriptions, FIRST_PRESCRIPTION_NO } from './data/prescriptions'
import { createVisits } from './data/visits'
import { summarizeLabs, type LabDraft, type LabReport } from './labs'
import { summarizePatients, type Patient, type PatientDraft } from './patients'
import type { Prescription, PrescriptionDraft } from './prescriptions'
import {
  stageChanges,
  type FlowStage,
  type Visit,
  type VisitDraft,
  type VisitStatus,
} from './visits'

const CLOCK_INTERVAL = 15_000

/** Sıradaki belge numarası: en büyük numaranın bir fazlası, var olan bir numarayla çakışmaz. */
const nextNo = (prefix: string, records: readonly { no: string }[], first: number): string =>
  `${prefix}-${Math.max(first - 1, ...records.map(({ no }) => Number(no.split('-')[1]))) + 1}`

/** Panelin ortak verisi: bütün sayfalar aynı kayıtları görür. Sayfa yenilenince başa döner. */
export const useHealthStore = defineStore('panel-health', () => {
  const patients = shallowRef<Patient[]>(createPatients())
  /** Geliş sırasıyla; akış panosu da bu sırayı kullanır */
  const visits = shallowRef<Visit[]>(createVisits(patients.value))
  const labs = shallowRef<LabReport[]>(createLabs(patients.value, visits.value))
  const prescriptions = shallowRef<Prescription[]>(
    createPrescriptions(patients.value, visits.value),
  )
  /** Bekleme süreleri bu saatle ilerler. */
  const now = useNow({ interval: CLOCK_INTERVAL })
  const today = computed(() => toDateKey(now.value))

  const labSummaries = computed(() => summarizeLabs(labs.value, labTests))
  const patientSummaries = computed(() =>
    summarizePatients(
      patients.value,
      {
        visits: visits.value,
        labs: labSummaries.value,
        prescriptions: prescriptions.value,
      },
      today.value,
    ),
  )
  const patientsById = computed(
    () => new Map(patientSummaries.value.map((patient) => [patient.id, patient])),
  )

  const findPatient = (id: string) => patientsById.value.get(id)
  const findVisit = (id: string) => visits.value.find((visit) => visit.id === id)
  const findDoctor = (id: string) => doctors.find((doctor) => doctor.id === id)
  const findDrug = (id: string) => drugs.find((drug) => drug.id === id)
  const findPrescription = (no: string) => prescriptions.value.find((item) => item.no === no)

  /** Odasında başka bir hasta varsa o muayene. */
  const examOf = (doctorId: string, exceptId?: string) =>
    visits.value.find(
      (visit) => visit.doctorId === doctorId && visit.status === 'exam' && visit.id !== exceptId,
    )

  /** Öncelikli hasta bekleyenlerin en önüne geçer. */
  function checkIn(draft: VisitDraft): void {
    const at = new Date().toISOString()
    const todayNos = visits.value.filter(({ day }) => day === today.value).map(({ no }) => no)
    const visit: Visit = {
      ...draft,
      id: crypto.randomUUID(),
      day: today.value,
      no: Math.max(0, ...todayNos) + 1,
      status: 'waiting',
      arrivedAt: at,
      stageAt: at,
      calledAt: null,
      doneAt: null,
      vitals: null,
      note: '',
    }
    const firstWaiting = visits.value.find(({ status }) => status === 'waiting')
    visits.value = moveCard(
      [...visits.value, visit],
      visit.id,
      {},
      draft.priority ? (firstWaiting?.id ?? null) : null,
    )
  }

  function setVisitStatus(id: string, status: VisitStatus): void {
    const at = new Date().toISOString()
    visits.value = visits.value.map((visit) =>
      visit.id === id ? { ...visit, ...stageChanges(visit, status, at) } : visit,
    )
  }

  /** Panoda taşır: aşaması değişir, `beforeId` hastasının önüne ya da sütunun sonuna geçer. */
  function moveVisit(id: string, status: FlowStage, beforeId: string | null): void {
    const visit = findVisit(id)
    if (!visit) return
    const changes = stageChanges(visit, status, new Date().toISOString())
    visits.value = moveCard(visits.value, id, changes, beforeId)
  }

  /** Aynı aşamada bu hastadan sonra gelenler; geri alınca sıradaki yeri bunlarla bulunur. */
  function followersOf({ id, status }: Visit): string[] {
    const index = visits.value.findIndex((visit) => visit.id === id)
    return visits.value
      .slice(index + 1)
      .filter((visit) => visit.status === status)
      .map((visit) => visit.id)
  }

  /** Geri alma: yalnızca bu kayıt önceki haline ve sırasına döner. */
  function restoreVisit(previous: Visit, followers: readonly string[]): void {
    const next = followers.find((id) => findVisit(id)?.status === previous.status)
    visits.value = moveCard(visits.value, previous.id, previous, next ?? null)
  }

  function orderLab(draft: LabDraft): LabReport {
    const report: LabReport = {
      ...draft,
      id: crypto.randomUUID(),
      no: nextNo('L', labs.value, FIRST_LAB_NO),
      orderedAt: new Date().toISOString(),
      resultAt: null,
      seenAt: null,
      values: {},
    }
    labs.value = [...labs.value, report]
    return report
  }

  function updateLab(id: string, changes: Partial<LabReport>): void {
    labs.value = labs.value.map((report) => (report.id === id ? { ...report, ...changes } : report))
  }

  /** Sonucu girilmiş istek silinmez. */
  function cancelLab(id: string): void {
    labs.value = labs.value.filter((report) => report.id !== id || report.resultAt)
  }

  const saveResults = (id: string, values: Record<string, number>) =>
    updateLab(id, { values, resultAt: new Date().toISOString() })
  const markSeen = (id: string, isSeen: boolean) =>
    updateLab(id, { seenAt: isSeen ? new Date().toISOString() : null })

  function addPatient(draft: PatientDraft): string {
    const id = crypto.randomUUID()
    patients.value = [...patients.value, { ...draft, id, registeredAt: today.value }]
    return id
  }

  function updatePatient(id: string, draft: PatientDraft): void {
    patients.value = patients.value.map((patient) =>
      patient.id === id ? { ...patient, ...draft } : patient,
    )
  }

  function prescribe(draft: PrescriptionDraft): string {
    const no = nextNo('R', prescriptions.value, FIRST_PRESCRIPTION_NO)
    prescriptions.value = [...prescriptions.value, { ...draft, no, date: today.value }]
    return no
  }

  return {
    patients,
    visits,
    labs,
    prescriptions,
    labSummaries,
    patientSummaries,
    doctors,
    drugs,
    labTests,
    now,
    today,
    findPatient,
    findVisit,
    findDoctor,
    findDrug,
    findPrescription,
    examOf,
    checkIn,
    setVisitStatus,
    moveVisit,
    followersOf,
    restoreVisit,
    orderLab,
    cancelLab,
    saveResults,
    markSeen,
    addPatient,
    updatePatient,
    prescribe,
  }
})
