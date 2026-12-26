import type { Health, PhaseId } from './projects'

export const TASK_STATUSES = ['todo', 'doing', 'review', 'done'] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]
export const PRIORITIES = ['low', 'medium', 'high'] as const
export type Priority = (typeof PRIORITIES)[number]

export interface ChecklistItem {
  id: string
  text: string
  done: boolean
}

export interface TaskDraft {
  title: string
  projectId: string
  phase: PhaseId
  assigneeId: string
  priority: Priority
  status: TaskStatus
  /** YYYY-MM-DD */
  due: string
  /** Tahmini iş, saat */
  hours: number
  checklist: ChecklistItem[]
}

export interface Task extends TaskDraft {
  id: string
  /** YYYY-MM-DD; tamamlanmadıysa null */
  doneAt: string | null
}

export const statusDotClass: Record<TaskStatus, string> = {
  todo: 'bg-chart-muted',
  doing: 'bg-chart-1',
  review: 'bg-chart-warning',
  done: 'bg-chart-success',
}

export const isOverdue = ({ status, due }: Task, today: string): boolean =>
  status !== 'done' && due < today
export const totalHours = (tasks: readonly Task[]): number =>
  tasks.reduce((sum, { hours }) => sum + hours, 0)

/** Biten işin saat olarak payı, 0–100 */
export function progressOf(tasks: readonly Task[]): number {
  const total = totalHours(tasks)
  const done = totalHours(tasks.filter(({ status }) => status === 'done'))
  return total ? Math.round((done / total) * 100) : 0
}

const ATTENTION_SHARE = 5
const RISK_SHARE = 12

/** Teslim tarihi geçmiş işlerin projedeki payına göre */
export function healthOf(tasks: readonly Task[], today: string): Health {
  const late = totalHours(tasks.filter((task) => isOverdue(task, today)))
  const share = (late / (totalHours(tasks) || 1)) * 100
  if (share >= RISK_SHARE) return 'atRisk'
  return share >= ATTENTION_SHARE ? 'attention' : 'onTrack'
}
