import dayjs from 'dayjs'
import type { LabSummary } from './labs'
import { activeDrugs, type ActiveDrug, type Prescription } from './prescriptions'
import type { Visit } from './visits'

export const ALLERGIES = ['penicillin', 'painkiller', 'sulfa', 'pollen', 'peanut'] as const
export type Allergy = (typeof ALLERGIES)[number]

export const CONDITIONS = ['hypertension', 'diabetes', 'cholesterol', 'thyroid', 'asthma'] as const
export type Condition = (typeof CONDITIONS)[number]

export const SEXES = ['female', 'male'] as const
export type Sex = (typeof SEXES)[number]

export const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', '0+', '0-'] as const
export type BloodType = (typeof BLOOD_TYPES)[number]

export interface Patient {
  id: string
  name: string
  phone: string
  email: string
  /** YYYY-MM-DD */
  birthDate: string
  sex: Sex
  bloodType: BloodType
  allergies: Allergy[]
  conditions: Condition[]
  /** YYYY-MM-DD */
  registeredAt: string
}

export type PatientDraft = Omit<Patient, 'id' | 'registeredAt'>

/** Bu yaşın altı çocuk polikliniğine yönlendirilir. */
export const ADULT_AGE = 18

export const ageOf = (birthDate: string, today: string): number =>
  dayjs(today).diff(birthDate, 'year')

export interface PatientSummary extends Patient {
  age: number
  /** Yeniden eskiye */
  visits: Visit[]
  /** Tamamlanan son muayene */
  last: Visit | null
  /** Hâlâ poliklinikteyse */
  open: Visit | null
  /** Yeniden eskiye */
  labs: LabSummary[]
  /** Yeniden eskiye */
  prescriptions: Prescription[]
  drugs: ActiveDrug[]
  /** Sınır dışı ve henüz incelenmemiş sonucu var */
  needsAttention: boolean
}

function groupByPatient<T extends { patientId: string }>(items: readonly T[]): Map<string, T[]> {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const group = groups.get(item.patientId)
    if (group) group.push(item)
    else groups.set(item.patientId, [item])
  }
  return groups
}

interface Records {
  visits: readonly Visit[]
  labs: readonly LabSummary[]
  prescriptions: readonly Prescription[]
}

/** Hasta dosyaları: kayıtlar, tahliller ve reçeteler hastaya göre toplanır. */
export function summarizePatients(
  patients: readonly Patient[],
  records: Records,
  today: string,
): PatientSummary[] {
  const visitsOf = groupByPatient(records.visits)
  const labsOf = groupByPatient(records.labs)
  const prescriptionsOf = groupByPatient(records.prescriptions)
  return patients.map((patient) => {
    const visits = [...(visitsOf.get(patient.id) ?? [])].sort((a, b) =>
      b.arrivedAt.localeCompare(a.arrivedAt),
    )
    const labs = labsOf.get(patient.id) ?? []
    const prescriptions = [...(prescriptionsOf.get(patient.id) ?? [])].sort((a, b) =>
      b.date === a.date ? b.no.localeCompare(a.no) : b.date.localeCompare(a.date),
    )
    return {
      ...patient,
      age: ageOf(patient.birthDate, today),
      visits,
      last: visits.find(({ status }) => status === 'done') ?? null,
      open: visits.find(({ status }) => status !== 'done' && status !== 'left') ?? null,
      labs,
      prescriptions,
      drugs: activeDrugs(prescriptions, today),
      needsAttention: labs.some((lab) => lab.state === 'toReview' && lab.abnormal.length > 0),
    }
  })
}
