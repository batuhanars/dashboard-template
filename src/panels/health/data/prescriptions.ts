import { createRandom } from '@/lib/mocks/random'
import { daysBetween } from '@/lib/day'
import type { Complaint } from '../clinic'
import type { Condition, Patient } from '../patients'
import { allergyConflicts, type Prescription, type PrescriptionItem } from '../prescriptions'
import type { Visit } from '../visits'
import { drugs } from './catalog'

const SEED = 83
export const FIRST_PRESCRIPTION_NO = 5001
const CHRONIC_DAYS = 90
/** Sürekli ilaç bitmeden bu kadar gün önce yenilenebilir. */
const RENEW_BEFORE = 10
const ACUTE_RATE = 0.7

const item = (
  drugId: string,
  timesPerDay: number,
  days: number,
  timing: PrescriptionItem['timing'] = 'afterMeal',
): PrescriptionItem => ({ drugId, dose: 1, timesPerDay, days, timing })

const CHRONIC: Record<Condition, PrescriptionItem> = {
  hypertension: item('pressure', 1, CHRONIC_DAYS, 'any'),
  diabetes: item('diabetes', 2, CHRONIC_DAYS),
  cholesterol: item('cholesterol', 1, CHRONIC_DAYS, 'any'),
  thyroid: item('thyroid', 1, CHRONIC_DAYS, 'beforeMeal'),
  asthma: item('asthma', 2, CHRONIC_DAYS, 'any'),
}

const ACUTE: Partial<Record<Complaint, PrescriptionItem[]>> = {
  fatigue: [item('vitamin', 1, 60, 'any')],
  fever: [item('penicillin', 2, 7), item('paracetamol', 3, 5)],
  stomach: [item('stomach', 1, 28, 'beforeMeal')],
  cough: [item('syrup', 3, 5)],
  childFever: [item('syrup', 3, 3)],
  redness: [{ ...item('eye', 3, 10, 'any'), dose: 2 }],
}

/** Tamamlanan muayenelerden: sürekli ilaçlar bittikçe, diğerleri şikâyete göre yazılır. */
export function createPrescriptions(
  patients: readonly Patient[],
  visits: readonly Visit[],
): Prescription[] {
  const random = createRandom(SEED)
  const byId = new Map(patients.map((patient) => [patient.id, patient]))
  const lastChronic = new Map<string, string>()

  return visits
    .flatMap((visit): Omit<Prescription, 'no'>[] => {
      const patient = byId.get(visit.patientId)
      if (!patient || visit.status !== 'done') return []
      const previous = lastChronic.get(patient.id)
      const isDue = !previous || daysBetween(previous, visit.day) >= CHRONIC_DAYS - RENEW_BEFORE
      const chronic = isDue ? patient.conditions.map((id) => CHRONIC[id]) : []
      if (chronic.length) lastChronic.set(patient.id, visit.day)
      const acute = random.next() < ACUTE_RATE ? (ACUTE[visit.complaint] ?? []) : []
      const items = [...chronic, ...acute].filter(({ drugId }) => {
        const drug = drugs.find(({ id }) => id === drugId)
        return drug && !allergyConflicts(drug, patient.allergies).length
      })
      if (!items.length) return []
      const { id: patientId } = patient
      return [{ patientId, doctorId: visit.doctorId, date: visit.day, items, note: '' }]
    })
    .map((prescription, i) => ({ ...prescription, no: `R-${FIRST_PRESCRIPTION_NO + i}` }))
}
