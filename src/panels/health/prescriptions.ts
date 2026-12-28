import { shiftDate } from '@/lib/day'
import type { Allergy } from './patients'

export type DrugUnit = 'tablet' | 'drop' | 'puff' | 'spoon'

export interface Drug {
  id: string
  name: string
  category: string
  unit: DrugUnit
  /** Bu alerjisi olana verilmez. */
  allergens: readonly Allergy[]
}

export const TIMINGS = ['any', 'beforeMeal', 'afterMeal'] as const
export type Timing = (typeof TIMINGS)[number]

export interface PrescriptionItem {
  drugId: string
  /** Bir seferde alınan miktar */
  dose: number
  timesPerDay: number
  days: number
  timing: Timing
}

export interface Prescription {
  no: string
  patientId: string
  doctorId: string
  /** YYYY-MM-DD */
  date: string
  items: PrescriptionItem[]
  note: string
}

export type PrescriptionDraft = Omit<Prescription, 'no' | 'date'>

/** İlacın son kullanılacağı gün */
export const lastDayOf = (date: string, { days }: PrescriptionItem): string =>
  shiftDate(date, days - 1)

/** Hastanın alerjisiyle çakışan etkenler. */
export const allergyConflicts = (drug: Drug, allergies: readonly Allergy[]): Allergy[] =>
  drug.allergens.filter((allergen) => allergies.includes(allergen))

export interface ActiveDrug extends PrescriptionItem {
  prescriptionNo: string
  until: string
}

/** Bugün kullanılan ilaçlar; aynı ilaç iki reçetede varsa yenisi geçerlidir. */
export function activeDrugs(prescriptions: readonly Prescription[], today: string): ActiveDrug[] {
  const newestFirst = [...prescriptions].sort((a, b) => b.date.localeCompare(a.date))
  const found = new Map<string, ActiveDrug>()
  for (const { no, date, items } of newestFirst) {
    for (const item of items) {
      if (found.has(item.drugId)) continue
      found.set(item.drugId, { ...item, prescriptionNo: no, until: lastDayOf(date, item) })
    }
  }
  return [...found.values()].filter(({ until }) => until >= today)
}
