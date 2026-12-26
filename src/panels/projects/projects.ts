import type { ChartColor } from '@/lib/chart-colors'
import { shiftDate } from '@/lib/day'
import type { Tone } from '@/lib/tones'

export const ROLES = ['manager', 'designer', 'developer', 'tester'] as const
export type Role = (typeof ROLES)[number]

export interface Member {
  id: string
  name: string
  role: Role
}

/** Her projenin sırayla geçtiği aşamalar */
export const PHASES = ['discovery', 'design', 'development', 'testing', 'launch'] as const
export type PhaseId = (typeof PHASES)[number]

export interface Phase {
  id: PhaseId
  /** YYYY-MM-DD; iki uç da dahil */
  start: string
  end: string
}

export const PROJECT_STATUSES = ['active', 'paused', 'done'] as const
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

export interface ProjectDraft {
  name: string
  client: string
  leadId: string
}

export interface Project extends ProjectDraft {
  id: string
  status: ProjectStatus
  phases: Phase[]
}

export const phaseColor: Record<PhaseId, ChartColor> = {
  discovery: 5,
  design: 2,
  development: 1,
  testing: 4,
  launch: 3,
}

/** Aşamaların toplam süredeki payı */
const PHASE_SHARES: Record<PhaseId, number> = {
  discovery: 0.12,
  design: 0.22,
  development: 0.4,
  testing: 0.16,
  launch: 0.1,
}

export const projectStart = ({ phases }: Project): string => phases[0]?.start ?? ''
export const projectEnd = ({ phases }: Project): string => phases.at(-1)?.end ?? ''

/** Verilen haftaya sığacak biçimde aşamaları art arda dizer. */
export function planPhases(start: string, weeks: number): Phase[] {
  const days = weeks * 7
  let used = 0
  let share = 0
  return PHASES.map((id) => {
    share += PHASE_SHARES[id]
    const until = Math.max(used + 1, Math.round(days * share))
    const phase = { id, start: shiftDate(start, used), end: shiftDate(start, until - 1) }
    used = until
    return phase
  })
}

export const HEALTHS = ['onTrack', 'attention', 'atRisk'] as const
export type Health = (typeof HEALTHS)[number]
export const healthTone: Record<Health, Tone> = {
  onTrack: 'success',
  attention: 'warning',
  atRisk: 'danger',
}
export const statusTone: Record<ProjectStatus, Tone> = {
  active: 'info',
  paused: 'neutral',
  done: 'success',
}
