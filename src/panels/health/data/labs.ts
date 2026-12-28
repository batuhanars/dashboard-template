import dayjs from 'dayjs'
import { createRandom, type Random } from '@/lib/mocks/random'
import type { LabPanel, LabReport, LabTest } from '../labs'
import { ADULT_AGE, ageOf, type Condition, type Patient } from '../patients'
import type { Visit } from '../visits'
import { labTests } from './catalog'

const SEED = 71
export const FIRST_LAB_NO = 1201
const CHRONIC_RATE = 0.4
const OTHER_RATE = 0.14
/** Sağlıklı kişide hafif sınır dışı çıkma olasılığı */
const DRIFT_RATE = 0.06
/** En yeni sonuçlardan bu kadarı henüz incelenmemiştir. */
const UNSEEN_COUNT = 9
const CRITICAL_POTASSIUM = 6.4

/** Hastalığa göre beklenen aralık: tahlil → [en az, en çok] */
const EXPECTED: Partial<Record<Condition, Record<string, [number, number]>>> = {
  diabetes: { glucose: [126, 184], hba1c: [6.5, 8.3] },
  cholesterol: { cholesterol: [208, 262], ldl: [136, 182], triglyceride: [148, 228] },
  thyroid: { tsh: [3.8, 7.1] },
}

const between = ([min, max]: readonly [number, number], random: Random) =>
  min + random.next() * (max - min)

function healthyRange({ low, high }: LabTest): [number, number] {
  if (low === null) return [(high ?? 1) * 0.6, (high ?? 1) * 0.94]
  if (high === null) return [low * 1.08, low * 1.6]
  return [low + (high - low) * 0.15, low + (high - low) * 0.85]
}

function valueFor(test: LabTest, patient: Patient, random: Random): number {
  const expected = patient.conditions.map((id) => EXPECTED[id]?.[test.id]).find(Boolean)
  const value = between(expected ?? healthyRange(test), random)
  const drifted =
    !expected && random.next() < DRIFT_RATE
      ? test.high === null
        ? (test.low ?? 1) * 0.92
        : test.high * (1.04 + random.next() * 0.1)
      : value
  return Number(drifted.toFixed(test.digits))
}

/** Hastaya uygun tahlil grubu; hep aynı grup istenir ki sonuçlar karşılaştırılabilsin. */
export function panelFor(patient: Patient, today: string): LabPanel {
  const has = (id: Condition) => patient.conditions.includes(id)
  if (has('diabetes')) return 'metabolic'
  if (has('cholesterol') || has('hypertension')) return 'lipid'
  if (has('thyroid')) return 'thyroid'
  return ageOf(patient.birthDate, today) < ADULT_AGE ? 'blood' : 'metabolic'
}

function resultsOf(panel: LabPanel, patient: Patient, random: Random): Record<string, number> {
  return Object.fromEntries(
    labTests[panel].map((test) => [test.id, valueFor(test, patient, random)]),
  )
}

type Unnumbered = Omit<LabReport, 'id' | 'no'>

function pastReport(visit: Visit, patient: Patient, random: Random): Unnumbered {
  const panel = panelFor(patient, visit.day)
  const resultAt = dayjs(visit.calledAt).add(random.int(60, 110), 'minute')
  return {
    patientId: patient.id,
    doctorId: visit.doctorId,
    visitId: visit.id,
    panel,
    orderedAt: dayjs(visit.calledAt).add(6, 'minute').toISOString(),
    resultAt: resultAt.toISOString(),
    seenAt: resultAt.add(random.int(20, 240), 'minute').toISOString(),
    values: resultsOf(panel, patient, random),
  }
}

/** Şu anda tahlilde olan hastalar: ilkinin sonucu çıkmış, diğerleri bekliyor. */
function liveReport(visit: Visit, patient: Patient, isReady: boolean, random: Random): Unnumbered {
  const panel = panelFor(patient, visit.day)
  return {
    patientId: patient.id,
    doctorId: visit.doctorId,
    visitId: visit.id,
    panel,
    orderedAt: visit.stageAt,
    resultAt: isReady ? dayjs(visit.stageAt).add(38, 'minute').toISOString() : null,
    seenAt: null,
    values: isReady ? resultsOf(panel, patient, random) : {},
  }
}

/** En yeni sonuçlar incelenmemiş görünür; şeker tahlillerinin en yenisinde kritik değer vardır. */
function markRecent(reports: readonly Unnumbered[]): Unnumbered[] {
  const firstUnseen = reports.length - UNSEEN_COUNT
  const critical = reports.map(({ panel }) => panel).lastIndexOf('metabolic')
  return reports.map((report, i) => ({
    ...report,
    ...((i >= firstUnseen || i === critical) && { seenAt: null }),
    ...(i === critical && { values: { ...report.values, potassium: CRITICAL_POTASSIUM } }),
  }))
}

export function createLabs(
  patients: readonly Patient[],
  visits: readonly Visit[],
  now = new Date(),
): LabReport[] {
  const random = createRandom(SEED)
  const byId = new Map(patients.map((patient) => [patient.id, patient]))
  const nowIso = now.toISOString()

  const past = visits.flatMap((visit) => {
    const patient = byId.get(visit.patientId)
    if (!patient || visit.status !== 'done') return []
    const isOrdered = random.next() < (patient.conditions.length ? CHRONIC_RATE : OTHER_RATE)
    const report = isOrdered ? pastReport(visit, patient, random) : null
    // Bugün istenenlerin sonucu gelecekte çıkmış görünmez
    return report?.resultAt && report.resultAt <= nowIso ? [report] : []
  })
  const live = visits
    .filter(({ status }) => status === 'lab')
    .flatMap((visit, i) => {
      const patient = byId.get(visit.patientId)
      return patient ? [liveReport(visit, patient, i === 0, random)] : []
    })
  return [...markRecent(past), ...live].map((report, i) => ({
    ...report,
    id: `lab-${i + 1}`,
    no: `L-${FIRST_LAB_NO + i}`,
  }))
}
