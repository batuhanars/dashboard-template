import type { Component } from 'vue'
import {
  BriefcaseBusiness,
  CirclePlay,
  CodeXml,
  FileText,
  Languages,
  ListChecks,
  Megaphone,
  Palette,
} from 'lucide-vue-next'
import type { Tone } from '@/lib/tones'
import type { Enrollment } from './enrollments'

export const CATEGORIES = ['software', 'design', 'marketing', 'business', 'language'] as const
export type Category = (typeof CATEGORIES)[number]

export const LEVELS = ['beginner', 'intermediate', 'advanced'] as const
export type Level = (typeof LEVELS)[number]

export const LESSON_TYPES = ['video', 'reading', 'quiz'] as const
export type LessonType = (typeof LESSON_TYPES)[number]

export const COURSE_STATUSES = ['published', 'draft', 'archived'] as const
export type CourseStatus = (typeof COURSE_STATUSES)[number]

export interface Lesson {
  id: string
  title: string
  type: LessonType
  minutes: number
}

export interface Section {
  id: string
  title: string
  lessons: Lesson[]
}

export interface Instructor {
  id: string
  name: string
  email: string
}

export interface Course {
  id: string
  title: string
  description: string
  category: Category
  level: Level
  instructorId: string
  /** TL; sıfırsa ücretsiz */
  price: number
  /** Yalnızca yayındaki kursa yeni kayıt alınır. */
  status: CourseStatus
  /** `YYYY-MM-DD` */
  createdAt: string
  sections: Section[]
}

export type CourseDraft = Omit<Course, 'id' | 'status' | 'createdAt'>

export interface CourseSummary extends Course {
  instructor: Instructor
  lessonCount: number
  minutes: number
  enrollments: Enrollment[]
  revenue: number
  /** Kursu bitirenlerin yüzdesi; kayıt yoksa null */
  completionRate: number | null
  /** 1–5; değerlendirme yoksa null */
  rating: number | null
  ratingCount: number
}

export const statusTone: Record<CourseStatus, Tone> = {
  published: 'success',
  draft: 'neutral',
  archived: 'warning',
}

/** Kategorinin simgesi ve kart başlığındaki rengi. */
export const categoryStyle: Record<Category, { icon: Component; class: string }> = {
  software: { icon: CodeXml, class: 'bg-chart-1/10 text-chart-1' },
  design: { icon: Palette, class: 'bg-chart-5/10 text-chart-5' },
  marketing: { icon: Megaphone, class: 'bg-chart-2/10 text-chart-2' },
  business: { icon: BriefcaseBusiness, class: 'bg-chart-3/10 text-chart-3' },
  language: { icon: Languages, class: 'bg-chart-4/10 text-chart-4' },
}

export const lessonIcon: Record<LessonType, Component> = {
  video: CirclePlay,
  reading: FileText,
  quiz: ListChecks,
}

export const lessonsOf = ({ sections }: Pick<Course, 'sections'>): Lesson[] =>
  sections.flatMap(({ lessons }) => lessons)

export const minutesOf = (lessons: readonly Pick<Lesson, 'minutes'>[]): number =>
  lessons.reduce((sum, { minutes }) => sum + minutes, 0)

export function summarizeCourse(
  course: Course,
  instructor: Instructor,
  enrollments: Enrollment[],
): CourseSummary {
  const lessons = lessonsOf(course)
  const ratings = enrollments.flatMap(({ review }) => (review ? [review.rating] : []))
  const finished = enrollments.filter(({ completedAt }) => completedAt).length
  return {
    ...course,
    instructor,
    enrollments,
    lessonCount: lessons.length,
    minutes: minutesOf(lessons),
    revenue: enrollments.reduce((sum, { paid }) => sum + paid, 0),
    completionRate: enrollments.length ? (finished / enrollments.length) * 100 : null,
    rating: ratings.length
      ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
      : null,
    ratingCount: ratings.length,
  }
}
