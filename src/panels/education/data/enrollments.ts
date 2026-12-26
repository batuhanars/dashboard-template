import dayjs from 'dayjs'
import { personAt } from '@/lib/mocks/people'
import { createRandom, type Random } from '@/lib/mocks/random'
import { lessonsOf, type Course } from '../courses'
import type { Enrollment, Review, Student } from '../enrollments'

const SEED = 71
const STUDENT_COUNT = 290
const ENROLLMENT_COUNT = 640
/** Kayıtlar zamanla artar: 1'den büyük değer yakın günleri sıklaştırır. */
const GROWTH = 1.15
const ARCHIVED_DAYS = 90
const DISCOUNT_RATE = 0.25
const DISCOUNT = 0.8
const FINISH_RATE = 0.62
const REVIEW_RATE = 0.4
const DAYS_PER_LESSON = 3

/** Kursların kayıt payı; sıra `data/courses.ts` ile aynıdır, taslaklara kayıt yoktur. */
const WEIGHTS = [22, 13, 17, 4, 14, 8, 9, 6, 13, 12, 0, 0, 5]
/** Beğeni düzeyi: 5 yıldız verme olasılığı */
const QUALITY = [0.7, 0.62, 0.75, 0.8, 0.45, 0.4, 0.5, 0.66, 0.58, 0.48, 0, 0, 0.35]

const COMMENTS: Record<number, string[]> = {
  5: [
    'Anlatım çok sade, her derste elimde çalışan bir şey vardı.',
    'Sorularıma hızlı yanıt aldım. Kesinlikle öneririm.',
    'Örnekler gerçek işlerden seçilmiş, ertesi gün işimde kullandım.',
    'Uzun zamandır ertelediğim konuyu sonunda bitirdim.',
  ],
  4: [
    'İçerik iyi, birkaç ders daha uzun olabilirdi.',
    'Beğendim, sınavlar biraz daha zor olabilir.',
    'Genel olarak çok faydalı, ek kaynak listesi güzel olurdu.',
  ],
  3: [
    'Konular iyi seçilmiş ama yer yer hızlı geçilmiş.',
    'Başlangıç için yeterli, ileri düzeyde beklentiyi karşılamıyor.',
  ],
  2: ['Ses kalitesi bazı derslerde düşük, dinlemek yordu.'],
}

function pickWeighted(random: Random): number {
  let rest = random.next() * WEIGHTS.reduce((sum, weight) => sum + weight, 0)
  return Math.max(
    0,
    WEIGHTS.findIndex((weight) => (rest -= weight) < 0),
  )
}

function createReview(quality: number, date: string, random: Random): Review {
  const roll = random.next()
  const rating = roll < quality ? 5 : roll < quality + 0.25 ? 4 : roll < 0.95 ? 3 : 2
  return { rating, comment: random.pick(COMMENTS[rating] ?? []), date }
}

function createEnrollment(
  index: number,
  courses: readonly Course[],
  today: dayjs.Dayjs,
  random: Random,
) {
  const courseIndex = pickWeighted(random)
  const course = courses[courseIndex] as Course
  const age = today.diff(course.createdAt, 'day')
  const newest = course.status === 'archived' ? ARCHIVED_DAYS : 0
  const daysAgo = newest + Math.floor((age - newest) * random.next() ** GROWTH)
  const lessonCount = lessonsOf(course).length

  const willFinish = random.next() < FINISH_RATE
  const pace = DAYS_PER_LESSON * (0.4 + random.next() * 1.4)
  const reachable = Math.min(lessonCount, Math.floor(daysAgo / pace))
  // Bırakanlar çoğunlukla ilk derslerde durur
  const lessonsDone = willFinish
    ? reachable
    : Math.min(reachable, Math.floor(random.next() ** 1.4 * lessonCount))
  const isFinished = lessonsDone === lessonCount
  const activeAgo =
    lessonsDone < reachable || isFinished ? daysAgo - lessonsDone * pace : random.int(0, 9)
  const day = (days: number) =>
    today.subtract(Math.max(0, Math.round(days)), 'day').format('YYYY-MM-DD')

  const lastActive = day(Math.min(daysAgo, activeAgo))
  const hasReview = random.next() < REVIEW_RATE && lessonsDone > lessonCount / 2
  const paid = random.next() < DISCOUNT_RATE ? Math.round(course.price * DISCOUNT) : course.price
  return {
    id: `enrollment-${index}`,
    courseId: course.id,
    studentId: `student-${random.int(0, STUDENT_COUNT - 1)}`,
    date: day(daysAgo),
    paid,
    lessonsDone,
    lastActive,
    completedAt: isFinished ? lastActive : null,
    review: hasReview ? createReview(QUALITY[courseIndex] ?? 0, lastActive, random) : null,
    remindedAt: null,
  }
}

export const createStudents = (): Student[] =>
  Array.from({ length: STUDENT_COUNT }, (_, i) => {
    const { name, email } = personAt(i)
    return { id: `student-${i}`, name, email }
  })

/** Yaklaşık on dört aylık kayıtlar, yeniden eskiye. Bir öğrenci bir kursa bir kez yazılır. */
export function createEnrollments(courses: readonly Course[], now = new Date()): Enrollment[] {
  const random = createRandom(SEED)
  const today = dayjs(now).startOf('day')
  const seen = new Set<string>()
  return Array.from({ length: ENROLLMENT_COUNT }, (_, i) =>
    createEnrollment(i, courses, today, random),
  )
    .filter(({ courseId, studentId }) => {
      const key = `${courseId} ${studentId}`
      const isNew = !seen.has(key)
      seen.add(key)
      return isNew
    })
    .sort((a, b) => b.date.localeCompare(a.date))
}
