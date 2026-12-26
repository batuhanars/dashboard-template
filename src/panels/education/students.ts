import type { Tone } from '@/lib/tones'
import type { CourseSummary } from './courses'
import { IDLE_DAYS, idleDays, progressOf, type Enrollment, type Student } from './enrollments'

export const STUDENT_STATES = ['active', 'idle', 'completed', 'none'] as const
/** `none`: henüz hiçbir kursa yazılmamış. */
export type StudentState = (typeof STUDENT_STATES)[number]

export const studentTone: Record<StudentState, Tone> = {
  active: 'info',
  idle: 'warning',
  completed: 'success',
  none: 'neutral',
}

export type StudentDraft = Omit<Student, 'id'>

export interface StudentSummary extends Student {
  enrollments: Enrollment[]
  completedCount: number
  /** Kurslarının ortalama ilerlemesi; kursu yoksa null */
  progress: number | null
  paid: number
  lastActive: string | null
  state: StudentState
}

/** Bitmemiş kursu olan öğrencinin durumunu, hangi kursta olursa olsun son dersi belirler. */
function stateOf(enrollments: readonly Enrollment[], today: string): StudentState {
  if (!enrollments.length) return 'none'
  if (enrollments.every(({ completedAt }) => completedAt)) return 'completed'
  return enrollments.some((item) => idleDays(item, today) < IDLE_DAYS) ? 'active' : 'idle'
}

export function summarizeStudent(
  student: Student,
  enrollments: Enrollment[],
  courseById: ReadonlyMap<string, CourseSummary>,
  today: string,
): StudentSummary {
  const progress = enrollments.reduce(
    (sum, item) => sum + progressOf(item, courseById.get(item.courseId)?.lessonCount ?? 0),
    0,
  )
  const [lastActive = null] = enrollments
    .map((item) => item.lastActive)
    .sort((a, b) => b.localeCompare(a))
  return {
    ...student,
    enrollments,
    completedCount: enrollments.filter(({ completedAt }) => completedAt).length,
    progress: enrollments.length ? progress / enrollments.length : null,
    paid: enrollments.reduce((sum, { paid }) => sum + paid, 0),
    lastActive,
    state: stateOf(enrollments, today),
  }
}
