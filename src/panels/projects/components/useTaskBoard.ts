import { formatNumber } from '@/lib/format'
import { foldText } from '@/lib/search'
import { shiftDate } from '../projects'
import { useProjectsStore } from '../store'
import { TASK_STATUSES, statusDotClass, totalHours, type Task, type TaskStatus } from '../tasks'
import { useUndoable } from './useUndoable'

/** Pano kalabalıklaşmasın: teslimi bundan uzak işler ve bundan eski bitenler görünmez. */
export const AHEAD_DAYS = 21
export const DONE_DAYS = 7

export function useTaskBoard() {
  const { t } = useI18n()
  const store = useProjectsStore()
  const run = useUndoable()
  const { filter, search } = useListQuery()

  const memberFilter = filter('member')
  const memberId = computed<string | null>({
    get: () => store.members.find(({ id }) => id === memberFilter.value)?.id ?? null,
    set: (value) => (memberFilter.value = value ?? ''),
  })
  const projectFilter = filter('project')
  const projectId = computed({
    get: () => store.findProject(projectFilter.value)?.id ?? 'all',
    set: (value) => (projectFilter.value = value === 'all' ? '' : value),
  })
  const draggingId = ref<string | null>(null)
  const announcement = ref('')

  function isInWindow({ status, due, doneAt }: Task): boolean {
    if (status === 'done') return (doneAt ?? '') > shiftDate(store.today, -DONE_DAYS)
    return status !== 'todo' || due <= shiftDate(store.today, AHEAD_DAYS)
  }
  const visible = computed(() => {
    const query = foldText(search.value.trim())
    return store.tasks.filter((task) => {
      const project = store.findProject(task.projectId)
      return (
        project?.status === 'active' &&
        isInWindow(task) &&
        (!memberId.value || task.assigneeId === memberId.value) &&
        (projectId.value === 'all' || task.projectId === projectId.value) &&
        foldText(`${task.title} ${project.name}`).includes(query)
      )
    })
  })
  const columns = computed(() =>
    TASK_STATUSES.map((status) => {
      const cards = visible.value.filter((task) => task.status === status)
      return {
        id: status,
        label: t(`projects.taskStatus.${status}`),
        dotClass: statusDotClass[status],
        cards,
        hint: cards.length
          ? t('projects.hours', { count: formatNumber(totalHours(cards)) })
          : undefined,
      }
    }),
  )

  function move(id: string, status: TaskStatus, beforeId: string | null) {
    const task = store.tasks.find((item) => item.id === id)
    if (!task) return
    const message = t('kanban.moved', {
      title: task.title,
      column: t(`projects.taskStatus.${status}`),
    })
    // Aynı sütunda sıra değiştirmek bildirim çıkarmaz
    if (task.status === status) store.moveTask(id, status, beforeId)
    else run(message, () => store.moveTask(id, status, beforeId))
    announcement.value = message
  }

  return { search, memberId, projectId, draggingId, announcement, columns, move }
}
