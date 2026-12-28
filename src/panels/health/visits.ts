import dayjs from 'dayjs'
import type { Tone } from '@/lib/tones'
import type { Complaint } from './clinic'

export const FLOW_STAGES = ['waiting', 'exam', 'lab', 'done'] as const
export type FlowStage = (typeof FLOW_STAGES)[number]
/** `left`: muayene olmadan ayrıldı */
export type VisitStatus = FlowStage | 'left'

export interface Vitals {
  systolic: number
  diastolic: number
  pulse: number
  glucose: number
}

/** Zamanlar ISO tarih ve saattir. */
export interface Visit {
  id: string
  /** YYYY-MM-DD */
  day: string
  /** Sıra numarası; her gün 1'den başlar. */
  no: number
  patientId: string
  doctorId: string
  complaint: Complaint
  priority: boolean
  status: VisitStatus
  arrivedAt: string
  /** Şu anki aşamaya geçtiği an */
  stageAt: string
  /** Muayeneye ilk alındığı an */
  calledAt: string | null
  doneAt: string | null
  /** Girişte ölçülür; henüz ölçülmediyse null */
  vitals: Vitals | null
  note: string
}

export type VisitDraft = Pick<Visit, 'patientId' | 'doctorId' | 'complaint' | 'priority'>

export const stageDotClass: Record<FlowStage, string> = {
  waiting: 'bg-chart-muted',
  exam: 'bg-chart-1',
  lab: 'bg-chart-warning',
  done: 'bg-chart-success',
}

/** Bir aşamada olağan sayılan en uzun süre, dakika */
const STAGE_LIMITS: Record<Exclude<FlowStage, 'done'>, number> = { waiting: 20, exam: 25, lab: 45 }
/** Sürenin bu kadarı geçince uyarı rengi başlar. */
const WARNING_RATIO = 0.75

export const isOpenVisit = ({ status }: Visit): boolean => status !== 'done' && status !== 'left'

export const minutesBetween = (from: string, to: string | Date): number =>
  Math.max(0, dayjs(to).diff(from, 'minute'))

/** Hastanın bulunduğu aşamada geçirdiği süre ve ne kadar uzadığı. */
export function stageTimer(visit: Visit, now: Date): { minutes: number; tone: Tone } {
  const minutes = minutesBetween(visit.stageAt, now)
  if (visit.status === 'done' || visit.status === 'left') return { minutes, tone: 'neutral' }
  const limit = STAGE_LIMITS[visit.status]
  if (minutes >= limit) return { minutes, tone: 'danger' }
  return { minutes, tone: minutes >= limit * WARNING_RATIO ? 'warning' : 'neutral' }
}

/** Aşama değişince güncellenen alanlar; beklemeye dönen hastanın muayene saati silinir. */
export function stageChanges(visit: Visit, status: VisitStatus, now: string): Partial<Visit> {
  if (visit.status === status) return {}
  if (status === 'left') return { status, stageAt: now }
  return {
    status,
    stageAt: now,
    calledAt: status === 'waiting' ? null : (visit.calledAt ?? now),
    doneAt: status === 'done' ? now : null,
  }
}
