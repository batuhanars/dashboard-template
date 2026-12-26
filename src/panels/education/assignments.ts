import type { Tone } from '@/lib/tones'
import type { CourseSummary } from './courses'
import type { Student } from './enrollments'

/** Bir kursun ödevi; öğrenci `afterLesson` kadar ders bitirince açılır. */
export interface Assignment {
  id: string
  courseId: string
  title: string
  instructions: string
  afterLesson: number
}

export const SUBMISSION_STATES = ['pending', 'returned', 'graded'] as const
/** `returned`: düzeltilmesi için öğrenciye geri gönderildi. */
export type SubmissionState = (typeof SUBMISSION_STATES)[number]

/** Teslim edilen ödev. Tarihler `YYYY-MM-DD`. */
export interface Submission {
  id: string
  assignmentId: string
  studentId: string
  answer: string
  submittedAt: string
  state: SubmissionState
  /** 0–100; yalnızca notu verilmiş ödevde */
  score: number | null
  feedback: string
  reviewedAt: string | null
}

export interface SubmissionSummary extends Submission {
  assignment: Assignment
  course: CourseSummary
  student: Student
  /** Bekleyen ödevin kaç gündür beklediği */
  waitingDays: number
}

export type SubmissionReview = Pick<Submission, 'state' | 'score' | 'feedback'>

export const MAX_SCORE = 100
export const PASS_SCORE = 60
/** Bundan uzun bekleyen ödev gecikmiş sayılır. */
export const LATE_DAYS = 3

export const submissionTone: Record<SubmissionState, Tone> = {
  pending: 'warning',
  returned: 'info',
  graded: 'success',
}
