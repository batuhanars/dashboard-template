import { changePct } from '@/lib/period'
import { daysBetween, shiftDate, weekOf } from '@/lib/day'
import { projectEnd } from '../projects'
import { useProjectsStore } from '../store'
import { TASK_STATUSES, isOverdue } from '../tasks'
import { useProjectSummary } from './useProjectSummary'

const WEEK_COUNT = 12
const LIST_COUNT = 6

export function useProjectsOverview() {
  const store = useProjectsStore()
  const summarize = useProjectSummary()

  const active = computed(() =>
    store.projects
      .filter(({ status }) => status === 'active')
      .map(summarize)
      .sort((a, b) => projectEnd(a).localeCompare(projectEnd(b))),
  )
  const done = computed(() => store.tasks.flatMap(({ doneAt }) => doneAt ?? []))
  const late = computed(() => store.openTasks.filter((task) => isOverdue(task, store.today)))

  const kpis = computed(() => {
    const start = weekOf(store.today)
    const countIn = (from: string, to: string) =>
      done.value.filter((date) => date >= from && date <= to).length
    const current = countIn(start, store.today)
    // Hafta bitmediği için geçen haftanın aynı gününe kadarıyla karşılaştırılır
    const previous = countIn(shiftDate(start, -7), shiftDate(store.today, -7))
    return {
      active: active.value.length,
      open: store.openTasks.length,
      late: late.value.length,
      done: { value: current, change: changePct(current, previous) },
    }
  })

  const weeks = computed(() => {
    const first = shiftDate(weekOf(store.today), -(WEEK_COUNT - 1) * 7)
    return Array.from({ length: WEEK_COUNT }, (_, i) => shiftDate(first, i * 7))
  })
  function countByWeek(dates: readonly string[]) {
    const keys = dates.map(weekOf)
    return weeks.value.map((week) => keys.filter((key) => key === week).length)
  }

  return {
    kpis,
    active,
    weeks,
    doneByWeek: computed(() => countByWeek(done.value)),
    dueByWeek: computed(() =>
      countByWeek(
        store.tasks
          .filter(({ projectId }) => store.findProject(projectId)?.status !== 'paused')
          .map(({ due }) => due),
      ),
    ),
    statuses: computed(() => {
      const ids = new Set(active.value.map(({ id }) => id))
      const tasks = store.tasks.filter(({ projectId }) => ids.has(projectId))
      return TASK_STATUSES.map((status) => ({
        status,
        count: tasks.filter((task) => task.status === status).length,
      }))
    }),
    /** Gecikenler önde, ardından teslimi en yakın olanlar */
    upcoming: computed(() =>
      [...store.openTasks].sort((a, b) => a.due.localeCompare(b.due)).slice(0, LIST_COUNT),
    ),
    /** Süren projelerde sıradaki aşama bitişleri */
    milestones: computed(() =>
      active.value
        .flatMap((project) =>
          project.phases
            .filter(({ end }) => end >= store.today)
            .map((phase) => ({
              id: `${project.id}-${phase.id}`,
              project,
              phase,
              days: daysBetween(store.today, phase.end),
            })),
        )
        .sort((a, b) => a.days - b.days)
        .slice(0, LIST_COUNT),
    ),
  }
}

export type ProjectsOverview = ReturnType<typeof useProjectsOverview>
