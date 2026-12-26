import dayjs from 'dayjs'
import { toDateKey } from '@/lib/calendar'
import type { Submission, SubmissionReview, SubmissionSummary } from './assignments'
import {
  summarizeCourse,
  type Course,
  type CourseDraft,
  type CourseSummary,
  type Instructor,
} from './courses'
import { createAssignments, createSubmissions } from './data/assignments'
import { createCourses, createInstructors } from './data/courses'
import { createEnrollments, createStudents } from './data/enrollments'
import type { Enrollment, Student } from './enrollments'
import { summarizeStudent, type StudentDraft, type StudentSummary } from './students'

/** Panelin ortak verisi: bütün sayfalar aynı kayıtları görür. Sayfa yenilenince başa döner. */
export const useEducationStore = defineStore('panel-education', () => {
  const instructors = shallowRef<Instructor[]>(createInstructors())
  const courses = shallowRef<Course[]>(createCourses())
  const students = shallowRef<Student[]>(createStudents())
  /** Yeniden eskiye */
  const enrollments = shallowRef<Enrollment[]>(createEnrollments(courses.value))
  const assignments = shallowRef(createAssignments(courses.value))
  const submissions = shallowRef<Submission[]>(
    createSubmissions(assignments.value, enrollments.value),
  )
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
  const courseById = computed(() => new Map(summaries.value.map((item) => [item.id, item])))
  const findCourse = (id: string) => courseById.value.get(id)

  /** Öğrenciler; kursları, ilerlemesi ve ödemesiyle. */
  const studentSummaries = computed<StudentSummary[]>(() => {
    const byStudent = new Map<string, Enrollment[]>()
    for (const item of enrollments.value) {
      byStudent.set(item.studentId, [...(byStudent.get(item.studentId) ?? []), item])
    }
    return students.value.map((student) =>
      summarizeStudent(student, byStudent.get(student.id) ?? [], courseById.value, today.value),
    )
  })
  const findStudent = (id: string) => studentSummaries.value.find((student) => student.id === id)

  /** Teslim edilen ödevler; öğrencisi ve kursuyla, yeniden eskiye. */
  const submissionSummaries = computed<SubmissionSummary[]>(() => {
    const byId = new Map(assignments.value.map((item) => [item.id, item]))
    return submissions.value.flatMap((submission) => {
      const assignment = byId.get(submission.assignmentId)
      const course = assignment && courseById.value.get(assignment.courseId)
      const student = studentById.value.get(submission.studentId)
      if (!course || !student) return []
      const waitingDays = dayjs(today.value).diff(submission.submittedAt, 'day')
      return [{ ...submission, assignment, course, student, waitingDays }]
    })
  })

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

  function addStudent(draft: StudentDraft): string {
    const id = crypto.randomUUID()
    students.value = [{ ...draft, id }, ...students.value]
    return id
  }

  function updateStudent(id: string, changes: StudentDraft): void {
    students.value = students.value.map((item) => (item.id === id ? { ...item, ...changes } : item))
  }

  function enroll(studentId: string, courseId: string, paid: number): void {
    const enrollment: Enrollment = {
      id: crypto.randomUUID(),
      studentId,
      courseId,
      paid,
      date: today.value,
      lessonsDone: 0,
      lastActive: today.value,
      completedAt: null,
      review: null,
      remindedAt: null,
    }
    enrollments.value = [enrollment, ...enrollments.value]
  }

  function markReminded(ids: readonly string[]): void {
    enrollments.value = enrollments.value.map((item) =>
      ids.includes(item.id) ? { ...item, remindedAt: today.value } : item,
    )
  }

  function restoreEnrollments(previous: readonly Enrollment[]): void {
    enrollments.value = [...previous]
  }

  function reviewSubmission(id: string, review: SubmissionReview): void {
    submissions.value = submissions.value.map((item) =>
      item.id === id ? { ...item, ...review, reviewedAt: today.value } : item,
    )
  }

  function restoreSubmissions(previous: readonly Submission[]): void {
    submissions.value = [...previous]
  }

  return {
    instructors,
    courses,
    students,
    enrollments,
    assignments,
    submissions,
    today,
    studentById,
    summaries,
    findCourse,
    studentSummaries,
    findStudent,
    submissionSummaries,
    addCourse,
    updateCourse,
    removeCourse,
    restoreCourses,
    addStudent,
    updateStudent,
    enroll,
    markReminded,
    restoreEnrollments,
    reviewSubmission,
    restoreSubmissions,
  }
})
