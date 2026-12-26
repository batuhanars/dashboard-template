import { foldText } from '@/lib/search'
import { LATE_DAYS, PASS_SCORE, SUBMISSION_STATES } from '../assignments'
import { useEducationStore } from '../store'

const FILTERS = [...SUBMISSION_STATES, 'all'] as const
export type SubmissionFilter = (typeof FILTERS)[number]

export function useAssignmentsPage() {
  const { submissionSummaries, assignments, summaries } = storeToRefs(useEducationStore())
  const { param, patch, filter, search, pageIndex } = useListQuery()

  /** Sayfa, yapılacak işle açılır: bekleyenler. */
  const state = computed<SubmissionFilter>({
    get: () => FILTERS.find((value) => value === param('state')) ?? 'pending',
    set: (value) => patch({ state: value === 'pending' ? undefined : value, page: undefined }),
  })
  const courseId = filter('course')
  const found = computed(() => {
    const query = foldText(search.value.trim())
    return submissionSummaries.value.filter(
      ({ student, assignment }) =>
        (!courseId.value || assignment.courseId === courseId.value) &&
        foldText(`${student.name} ${assignment.title}`).includes(query),
    )
  })
  /** Değerlendirme sırası: en uzun bekleyen önde. */
  const queue = computed(() => found.value.filter((item) => item.state === 'pending').reverse())
  function byState(value: SubmissionFilter) {
    if (value === 'all') return found.value
    return value === 'pending' ? queue.value : found.value.filter((item) => item.state === value)
  }
  const list = useListRows(
    computed(() => byState(state.value)),
    {
      student: (a, b) => a.student.name.localeCompare(b.student.name, 'tr'),
      assignment: (a, b) => a.assignment.title.localeCompare(b.assignment.title, 'tr'),
      submittedAt: (a, b) => a.submittedAt.localeCompare(b.submittedAt),
      score: (a, b) => (a.score ?? -1) - (b.score ?? -1),
    },
    pageIndex,
  )

  const kpis = computed(() => {
    const pending = submissionSummaries.value.filter((item) => item.state === 'pending')
    const scores = submissionSummaries.value.flatMap(({ score }) => score ?? [])
    const total = scores.reduce((sum, score) => sum + score, 0)
    const passed = scores.filter((score) => score >= PASS_SCORE).length
    return {
      pending: pending.length,
      late: pending.filter(({ waitingDays }) => waitingDays > LATE_DAYS).length,
      average: scores.length ? total / scores.length : 0,
      passed: scores.length ? (passed / scores.length) * 100 : 0,
    }
  })

  return {
    state,
    courseId,
    /** Ödevi olan kurslar */
    courses: computed(() =>
      summaries.value.filter(({ id }) => assignments.value.some((item) => item.courseId === id)),
    ),
    search,
    pageIndex,
    queue,
    counts: computed(() => FILTERS.map((value) => ({ value, count: byState(value).length }))),
    kpis,
    ...list,
  }
}
