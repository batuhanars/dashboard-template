import { foldText } from '@/lib/search'
import { CATEGORIES, COURSE_STATUSES, type Category, type CourseSummary } from '../courses'
import { useEducationStore } from '../store'

const FILTERS = ['all', ...COURSE_STATUSES] as const
export type CourseFilter = (typeof FILTERS)[number]

export const SORTS = ['popular', 'newest', 'rating', 'title'] as const
export type CourseSort = (typeof SORTS)[number]

const comparators: Record<CourseSort, (a: CourseSummary, b: CourseSummary) => number> = {
  popular: (a, b) => b.enrollments.length - a.enrollments.length,
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
  title: (a, b) => a.title.localeCompare(b.title, 'tr'),
}

export function useCoursesPage() {
  const { summaries } = storeToRefs(useEducationStore())
  const { param, patch, search } = useListQuery()

  const status = computed<CourseFilter>({
    get: () => FILTERS.find((value) => value === param('status')) ?? 'all',
    set: (value) => patch({ status: value === 'all' ? undefined : value }),
  })
  const category = computed<Category | 'all'>({
    get: () => CATEGORIES.find((value) => value === param('category')) ?? 'all',
    set: (value) => patch({ category: value === 'all' ? undefined : value }),
  })
  const sort = computed<CourseSort>({
    get: () => SORTS.find((value) => value === param('sort')) ?? 'popular',
    set: (value) => patch({ sort: value === 'popular' ? undefined : value }),
  })

  const found = computed(() => {
    const query = foldText(search.value.trim())
    return summaries.value.filter(
      (course) =>
        (category.value === 'all' || course.category === category.value) &&
        foldText(`${course.title} ${course.instructor.name}`).includes(query),
    )
  })
  const byStatus = (value: CourseFilter) =>
    value === 'all' ? found.value : found.value.filter((course) => course.status === value)

  return {
    status,
    category,
    sort,
    search,
    counts: computed(() => FILTERS.map((value) => ({ value, count: byStatus(value).length }))),
    courses: computed(() => [...byStatus(status.value)].sort(comparators[sort.value])),
    clear: () => patch({ q: undefined, category: undefined, status: undefined }),
  }
}
