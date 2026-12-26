import { toDateKey } from '@/lib/calendar'
import {
  summarizeCourse,
  type Course,
  type CourseDraft,
  type CourseSummary,
  type Instructor,
} from './courses'
import { createCourses, createInstructors } from './data/courses'
import { createEnrollments, createStudents } from './data/enrollments'
import type { Enrollment, Student } from './enrollments'

/** Panelin ortak verisi: bütün sayfalar aynı kayıtları görür. Sayfa yenilenince başa döner. */
export const useEducationStore = defineStore('panel-education', () => {
  const instructors = shallowRef<Instructor[]>(createInstructors())
  const courses = shallowRef<Course[]>(createCourses())
  const students = shallowRef<Student[]>(createStudents())
  /** Yeniden eskiye */
  const enrollments = shallowRef<Enrollment[]>(createEnrollments(courses.value))
  const now = useNow({ interval: 60_000 })
  const today = computed(() => toDateKey(now.value))

  const studentById = computed(() => new Map(students.value.map((item) => [item.id, item])))
  /** Kurslar; eğitmeni, öğrenci sayısı, geliri ve puanıyla. */
  const summaries = computed<CourseSummary[]>(() =>
    courses.value.flatMap((course) => {
      const instructor = instructors.value.find(({ id }) => id === course.instructorId)
      const enrolled = enrollments.value.filter(({ courseId }) => courseId === course.id)
      return instructor ? [summarizeCourse(course, instructor, enrolled)] : []
    }),
  )
  const findCourse = (id: string) => summaries.value.find((course) => course.id === id)

  function addCourse(draft: CourseDraft): string {
    const id = crypto.randomUUID()
    courses.value = [{ ...draft, id, status: 'draft', createdAt: today.value }, ...courses.value]
    return id
  }

  function updateCourse(id: string, changes: Partial<Course>): void {
    courses.value = courses.value.map((item) => (item.id === id ? { ...item, ...changes } : item))
  }

  function removeCourse(id: string): void {
    courses.value = courses.value.filter((item) => item.id !== id)
  }

  /** Geri alma: listenin önceki hali döner. */
  function restoreCourses(previous: readonly Course[]): void {
    courses.value = [...previous]
  }

  function setReminded(enrollmentId: string, remindedAt: string | null): void {
    enrollments.value = enrollments.value.map((item) =>
      item.id === enrollmentId ? { ...item, remindedAt } : item,
    )
  }

  return {
    instructors,
    courses,
    students,
    enrollments,
    today,
    studentById,
    summaries,
    findCourse,
    addCourse,
    updateCourse,
    removeCourse,
    restoreCourses,
    setReminded,
  }
})
