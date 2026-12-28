import type { Tone } from '@/lib/tones'

export const LAB_PANELS = ['blood', 'metabolic', 'lipid', 'thyroid'] as const
export type LabPanel = (typeof LAB_PANELS)[number]

/** Sınırlar örnektir. Yalnızca bir yönde sınırı olan tahlilde diğeri null olur. */
export interface LabTest {
  id: string
  unit: string
  low: number | null
  high: number | null
  criticalLow: number | null
  criticalHigh: number | null
  digits: number
}

export interface LabReport {
  id: string
  no: string
  patientId: string
  doctorId: string
  /** Muayene sırasında istendiyse */
  visitId: string | null
  panel: LabPanel
  orderedAt: string
  /** Sonuç çıkana kadar null */
  resultAt: string | null
  /** Doktorun sonucu gördüğü an */
  seenAt: string | null
  /** Tahlil kimliği → değer */
  values: Record<string, number>
}

export type LabDraft = Pick<LabReport, 'patientId' | 'doctorId' | 'visitId' | 'panel'>

export type LabState = 'pending' | 'toReview' | 'seen'
export type ValueLevel = 'normal' | 'low' | 'high' | 'criticalLow' | 'criticalHigh'

export const labStateTone: Record<LabState, Tone> = {
  pending: 'neutral',
  toReview: 'info',
  seen: 'success',
}

export const levelTone: Record<ValueLevel, Tone> = {
  normal: 'success',
  low: 'warning',
  high: 'warning',
  criticalLow: 'danger',
  criticalHigh: 'danger',
}

export function labStateOf({ resultAt, seenAt }: LabReport): LabState {
  if (!resultAt) return 'pending'
  return seenAt ? 'seen' : 'toReview'
}

export function levelOf(test: LabTest, value: number): ValueLevel {
  if (test.criticalLow !== null && value <= test.criticalLow) return 'criticalLow'
  if (test.criticalHigh !== null && value >= test.criticalHigh) return 'criticalHigh'
  if (test.low !== null && value < test.low) return 'low'
  return test.high !== null && value > test.high ? 'high' : 'normal'
}

export const isCritical = (level: ValueLevel): boolean => levelTone[level] === 'danger'

export interface LabRow {
  test: LabTest
  value: number
  level: ValueLevel
  /** Aynı tahlilin bir önceki sonucu */
  previous: number | null
}

export interface LabSummary extends LabReport {
  state: LabState
  rows: LabRow[]
  /** Sınır dışındaki değerler; kritik olan başta */
  abnormal: LabRow[]
  critical: boolean
  /** Karşılaştırılan önceki sonucun tarihi */
  previousAt: string | null
}

function summarize(
  report: LabReport,
  tests: readonly LabTest[],
  previous: LabReport | undefined,
): LabSummary {
  const rows = tests.flatMap((test): LabRow[] => {
    const value = report.values[test.id]
    if (value === undefined) return []
    return [
      { test, value, level: levelOf(test, value), previous: previous?.values[test.id] ?? null },
    ]
  })
  const abnormal = rows
    .filter(({ level }) => level !== 'normal')
    .sort((a, b) => Number(isCritical(b.level)) - Number(isCritical(a.level)))
  return {
    ...report,
    state: labStateOf(report),
    rows,
    abnormal,
    critical: abnormal.some(({ level }) => isCritical(level)),
    previousAt: previous?.resultAt ?? null,
  }
}

/** Yeniden eskiye; her sonuç hastanın aynı türdeki önceki sonucuyla eşleşir. */
export function summarizeLabs(
  reports: readonly LabReport[],
  testsOf: Record<LabPanel, readonly LabTest[]>,
): LabSummary[] {
  const latest = new Map<string, LabReport>()
  return [...reports]
    .sort((a, b) => a.orderedAt.localeCompare(b.orderedAt))
    .map((report) => {
      const key = `${report.patientId}/${report.panel}`
      const previous = latest.get(key)
      if (report.resultAt) latest.set(key, report)
      return summarize(report, testsOf[report.panel], previous)
    })
    .reverse()
}
