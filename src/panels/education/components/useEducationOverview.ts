import dayjs from 'dayjs'
import { bucketsOf, changePct, sumBy, sumByBucket } from '@/lib/period'
import { CATEGORIES } from '../courses'
import { IDLE_DAYS, idleDays, progressOf } from '../enrollments'
import { useEducationStore } from '../store'

const WINDOW_DAYS = 30
const ACTIVE_DAYS = 7
const POPULAR_DAYS = 90
const MONTHS = 12
const LIST_COUNT = 5
/** Bundan uzun süre ara veren öğrenci listede tutulmaz. */
const LOST_DAYS = 45
const STARTED_PCT = 20

/** Özet sayfası: kayıtlar, gelir, öğrencilerin ilerlemesi ve değerlendirmeler. */
export function useEducationOverview() {
  const { enrollments, summaries, studentById, today } = storeToRefs(useEducationStore())

  const daysAgo = (days: number) => dayjs(today.value).subtract(days, 'day').format('YYYY-MM-DD')
  const courseById = computed(() => new Map(summaries.value.map((course) => [course.id, course])))

  const kpis = computed(() => {
    const [monthAgo, twoMonthsAgo] = [daysAgo(WINDOW_DAYS), daysAgo(2 * WINDOW_DAYS)]
    const current = enrollments.value.filter(({ date }) => date > monthAgo)
    const previous = enrollments.value.filter(({ date }) => date > twoMonthsAgo && date <= monthAgo)
    const days = bucketsOf(
      { start: dayjs(monthAgo).add(1, 'day'), end: dayjs(today.value).add(1, 'day') },
      'day',
    )
    const revenueOf = (items: typeof current) => items.reduce((sum, { paid }) => sum + paid, 0)
    const active = new Set(
      enrollments.value
        .filter(({ lastActive }) => lastActive > daysAgo(ACTIVE_DAYS))
        .map(({ studentId }) => studentId),
    )
    const finished = enrollments.value.filter(({ completedAt }) => completedAt).length
    return {
      enrollments: {
        value: current.length,
        change: changePct(current.length, previous.length),
        trend: sumByBucket(
          current.map(({ date }) => [date, 1] as const),
          days,
          'day',
        ),
      },
      revenue: {
        value: revenueOf(current),
        change: changePct(revenueOf(current), revenueOf(previous)),
        trend: sumByBucket(
          current.map(({ date, paid }) => [date, paid] as const),
          days,
          'day',
        ),
      },
      active: active.size,
      completion: enrollments.value.length ? (finished / enrollments.value.length) * 100 : 0,
    }
  })

  const months = computed(() => {
    const end = dayjs(today.value).startOf('month').add(1, 'month')
    return bucketsOf({ start: end.subtract(MONTHS, 'month'), end }, 'month')
  })
  const countByMonth = (dates: string[]) =>
    sumByBucket(
      dates.map((date) => [date, 1] as const),
      months.value,
      'month',
    )

  return {
    kpis,
    months,
    monthlyEnrolled: computed(() => countByMonth(enrollments.value.map(({ date }) => date))),
    monthlyFinished: computed(() =>
      countByMonth(enrollments.value.flatMap(({ completedAt }) => completedAt ?? [])),
    ),
    categories: computed(() =>
      CATEGORIES.map((category) => ({
        category,
        count: summaries.value
          .filter((course) => course.category === category)
          .reduce((sum, course) => sum + course.enrollments.length, 0),
      })),
    ),
    popular: computed(() =>
      sumBy(
        enrollments.value
          .filter(({ date }) => date > daysAgo(POPULAR_DAYS))
          .map(({ courseId }) => [courseId, 1] as const),
      )
        .slice(0, LIST_COUNT)
        .map((item) => ({ ...item, name: courseById.value.get(item.id)?.title ?? '' })),
    ),
    /** İlerlemiş ama ara vermiş öğrenciler; en çok ilerleyen önde. */
    idle: computed(() =>
      enrollments.value
        .filter(({ completedAt }) => !completedAt)
        .map((enrollment) => {
          const course = courseById.value.get(enrollment.courseId)
          return {
            ...enrollment,
            course,
            student: studentById.value.get(enrollment.studentId),
            days: idleDays(enrollment, today.value),
            progress: progressOf(enrollment, course?.lessonCount ?? 0),
          }
        })
        .filter(
          ({ days, progress }) => days >= IDLE_DAYS && days <= LOST_DAYS && progress >= STARTED_PCT,
        )
        .sort((a, b) => b.progress - a.progress)
        .slice(0, LIST_COUNT),
    ),
    reviews: computed(() =>
      enrollments.value
        .flatMap(({ id, courseId, studentId, review }) =>
          review
            ? [
                {
                  ...review,
                  id,
                  course: courseById.value.get(courseId),
                  student: studentById.value.get(studentId),
                },
              ]
            : [],
        )
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, LIST_COUNT),
    ),
  }
}

export type EducationOverview = ReturnType<typeof useEducationOverview>
