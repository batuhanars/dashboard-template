import type { Tone } from '@/lib/tones'
import { shiftDate, weekOf, type Member } from '../projects'
import { useProjectsStore } from '../store'
import { totalHours, type Task } from '../tasks'

export const WEEK_COUNT = 6
/** Bir kişinin haftalık proje saati */
export const CAPACITY = 32
const BUSY_SHARE = 0.75

/** Kişilerin önümüzdeki haftalardaki yükü: iş, teslim tarihinin haftasına yazılır. */
export function useWorkload() {
  const store = useProjectsStore()
  const { param, patch } = useListQuery()

  const weeks = computed(() => {
    const first = weekOf(store.today)
    return Array.from({ length: WEEK_COUNT }, (_, i) => shiftDate(first, i * 7))
  })
  /** Geciken işler bu haftanın yüküdür. */
  function weekOfTask({ due }: Task): string {
    const [current = ''] = weeks.value
    const week = weekOf(due)
    return week < current ? current : week
  }
  function loadOf(member: Member) {
    const own = store.openTasks.filter(({ assigneeId }) => assigneeId === member.id)
    const cells = weeks.value.map((week) => {
      const tasks = own.filter((task) => weekOfTask(task) === week)
      return { week, tasks, hours: totalHours(tasks) }
    })
    return { ...member, tasks: own, cells }
  }
  const rows = computed(() => store.members.map(loadOf))

  const selectedMember = computed(
    () => rows.value.find(({ id }) => id === param('member')) ?? rows.value[0],
  )
  const selectedWeek = computed(() => weeks.value.find((week) => week === param('week')) ?? null)

  return {
    weeks,
    rows,
    selectedMember,
    selectedWeek,
    /** Hafta seçilmediyse kişinin bütün açık işleri */
    selectedTasks: computed(() => {
      const tasks = selectedMember.value?.tasks ?? []
      return selectedWeek.value
        ? tasks.filter((task) => weekOfTask(task) === selectedWeek.value)
        : tasks
    }),
    select: (member: string, week?: string) => patch({ member, week }),
    kpis: computed(() => {
      const thisWeek = rows.value.map(({ cells }) => cells[0]?.hours ?? 0)
      const total = thisWeek.reduce((sum, hours) => sum + hours, 0)
      return {
        load: Math.round((total / (CAPACITY * rows.value.length)) * 100),
        over: thisWeek.filter((hours) => hours > CAPACITY).length,
        free: thisWeek.reduce((sum, hours) => sum + Math.max(0, CAPACITY - hours), 0),
      }
    }),
  }
}

export type WorkloadRow = ReturnType<typeof useWorkload>['rows']['value'][number]

export function loadTone(hours: number): Tone {
  if (!hours) return 'neutral'
  if (hours > CAPACITY) return 'danger'
  return hours >= CAPACITY * BUSY_SHARE ? 'warning' : 'success'
}
