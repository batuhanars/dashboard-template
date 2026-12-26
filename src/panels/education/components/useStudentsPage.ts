import dayjs from 'dayjs'
import { foldText } from '@/lib/search'
import { useEducationStore } from '../store'
import { STUDENT_STATES } from '../students'

const ACTIVE_DAYS = 7
const FILTERS = ['all', ...STUDENT_STATES] as const
export type StudentFilter = (typeof FILTERS)[number]

export function useStudentsPage() {
  const { studentSummaries, enrollments, today } = storeToRefs(useEducationStore())
  const { param, patch, search, pageIndex } = useListQuery()

  const state = computed<StudentFilter>({
    get: () => FILTERS.find((value) => value === param('state')) ?? 'all',
    set: (value) => patch({ state: value === 'all' ? undefined : value, page: undefined }),
  })
  const found = computed(() => {
    const query = foldText(search.value.trim())
    return studentSummaries.value
      .filter(({ name, email }) => foldText(`${name} ${email}`).includes(query))
      .sort((a, b) => (b.lastActive ?? '').localeCompare(a.lastActive ?? ''))
  })
  const byState = (value: StudentFilter) =>
    value === 'all' ? found.value : found.value.filter((student) => student.state === value)
  const list = useListRows(
    computed(() => byState(state.value)),
    {
      name: (a, b) => a.name.localeCompare(b.name, 'tr'),
      courses: (a, b) => a.enrollments.length - b.enrollments.length,
      progress: (a, b) => (a.progress ?? -1) - (b.progress ?? -1),
      lastActive: (a, b) => (a.lastActive ?? '').localeCompare(b.lastActive ?? ''),
      paid: (a, b) => a.paid - b.paid,
    },
    pageIndex,
  )

  const kpis = computed(() => {
    const since = dayjs(today.value).subtract(ACTIVE_DAYS, 'day').format('YYYY-MM-DD')
    const items = studentSummaries.value
    return {
      total: items.length,
      active: items.filter(({ lastActive }) => lastActive && lastActive > since).length,
      idle: items.filter((student) => student.state === 'idle').length,
      average: items.length ? enrollments.value.length / items.length : 0,
    }
  })

  return {
    state,
    search,
    pageIndex,
    counts: computed(() => FILTERS.map((value) => ({ value, count: byState(value).length }))),
    kpis,
    ...list,
  }
}
