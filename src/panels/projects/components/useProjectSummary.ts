import { useProjectsStore } from '../store'
import { healthOf, isOverdue, progressOf } from '../tasks'
import type { Project } from '../projects'

/** Projeyi görevlerinden hesaplanan durumuyla birleştirir. */
export function useProjectSummary() {
  const store = useProjectsStore()

  return function summarize(project: Project) {
    const tasks = store.tasksOf(project.id)
    return {
      ...project,
      progress: progressOf(tasks),
      health: healthOf(tasks, store.today),
      taskCount: tasks.length,
      openCount: tasks.filter(({ status }) => status !== 'done').length,
      lateCount: tasks.filter((task) => isOverdue(task, store.today)).length,
      memberIds: [...new Set(tasks.map(({ assigneeId }) => assigneeId))],
    }
  }
}

export type ProjectSummary = ReturnType<ReturnType<typeof useProjectSummary>>
