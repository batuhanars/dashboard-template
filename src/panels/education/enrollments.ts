import dayjs from 'dayjs'
import type { Tone } from '@/lib/tones'

export interface Student {
  id: string
  name: string
  email: string
  phone: string
}

export interface Review {
  /** 1–5 */
  rating: number
  comment: string
  date: string
}

/** Bir öğrencinin bir kurstaki kaydı. Bütün tarihler `YYYY-MM-DD`. */
export interface Enrollment {
  id: string
  courseId: string
  studentId: string
  date: string
  paid: number
  /** Dersler sırayla ilerler: biten ders sayısı */
  lessonsDone: number
  lastActive: string
  completedAt: string | null
  review: Review | null
  /** Son hatırlatma e-postası */
  remindedAt: string | null
}

/** Bu kadar gün ders açmayan öğrenci ara vermiş sayılır. */
export const IDLE_DAYS = 14

export const ENROLLMENT_STATES = ['active', 'idle', 'completed'] as const
export type EnrollmentState = (typeof ENROLLMENT_STATES)[number]

export const enrollmentTone: Record<EnrollmentState, Tone> = {
  active: 'info',
  idle: 'warning',
  completed: 'success',
}

export const idleDays = ({ lastActive }: Enrollment, today: string) =>
  dayjs(today).diff(lastActive, 'day')

export function enrollmentState(enrollment: Enrollment, today: string): EnrollmentState {
  if (enrollment.completedAt) return 'completed'
  return idleDays(enrollment, today) >= IDLE_DAYS ? 'idle' : 'active'
}

/** Bitiren öğrenci, kursa sonradan ders eklense de tamamlamış kalır. */
export function progressOf({ completedAt, lessonsDone }: Enrollment, lessonCount: number): number {
  if (completedAt) return 100
  return lessonCount ? Math.min(100, Math.round((lessonsDone / lessonCount) * 100)) : 0
}
