import { moveCard } from '@/lib/kanban'
import { toDateKey } from '@/lib/calendar'
import { createMembers, createProjects } from './data/projects'
import { createTasks } from './data/tasks'
import { daysBetween, shiftDate } from '@/lib/day'
import {
  planPhases,
  type Member,
  type Phase,
  type Project,
  type ProjectDraft,
  type ProjectStatus,
} from './projects'
import type { Task, TaskDraft, TaskStatus } from './tasks'

const CLOCK_INTERVAL = 60_000

/** Panelin ortak verisi: bütün sayfalar aynı kayıtları görür. Sayfa yenilenince başa döner. */
export const useProjectsStore = defineStore('panel-projects', () => {
  const clock = useNow({ interval: CLOCK_INTERVAL })
  const today = computed(() => toDateKey(clock.value))

  const members = shallowRef<Member[]>(createMembers())
  const projects = shallowRef<Project[]>(createProjects(members.value, today.value))
  /** Dizideki sıra panodaki sıradır. */
  const tasks = shallowRef<Task[]>(createTasks(projects.value, members.value, today.value))

  const findProject = (id: string) => projects.value.find((project) => project.id === id)
  const memberName = (id: string) => members.value.find((member) => member.id === id)?.name ?? ''
  const tasksByProject = computed(() => {
    const groups = new Map<string, Task[]>(projects.value.map(({ id }) => [id, []]))
    for (const task of tasks.value) groups.get(task.projectId)?.push(task)
    return groups
  })
  const tasksOf = (projectId: string) => tasksByProject.value.get(projectId) ?? []
  /** Bekletilen projelerin işleri panoya, gecikenlere ve iş yüküne girmez. */
  const openTasks = computed(() =>
    tasks.value.filter(
      ({ status, projectId }) => status !== 'done' && findProject(projectId)?.status === 'active',
    ),
  )

  /** Durum değişince bitiş günü de güncellenir. */
  const doneAtFor = (status: TaskStatus, previous: string | null) =>
    status === 'done' ? (previous ?? today.value) : null

  function saveTask(draft: TaskDraft, id?: string): void {
    const current = tasks.value.find((task) => task.id === id)
    const task: Task = {
      ...draft,
      id: current?.id ?? crypto.randomUUID(),
      doneAt: doneAtFor(draft.status, current?.doneAt ?? null),
    }
    tasks.value = current
      ? tasks.value.map((item) => (item.id === id ? task : item))
      : [...tasks.value, task]
  }

  function moveTask(id: string, status: TaskStatus, beforeId: string | null): void {
    const task = tasks.value.find((item) => item.id === id)
    if (!task) return
    const doneAt = doneAtFor(status, task.doneAt)
    tasks.value = moveCard(tasks.value, id, { status, doneAt }, beforeId)
  }

  /** Yerini değiştirmeden bitti ya da yapılacak olarak işaretler. */
  function toggleTask(id: string): void {
    tasks.value = tasks.value.map((task) => {
      if (task.id !== id) return task
      const status = task.status === 'done' ? 'todo' : 'done'
      return { ...task, status, doneAt: doneAtFor(status, null) }
    })
  }

  function assignTask(id: string, assigneeId: string): void {
    tasks.value = tasks.value.map((task) => (task.id === id ? { ...task, assigneeId } : task))
  }

  function removeTask(id: string): void {
    tasks.value = tasks.value.filter((task) => task.id !== id)
  }

  function addProject(draft: ProjectDraft, start: string, weeks: number): Project {
    const project: Project = {
      ...draft,
      id: crypto.randomUUID(),
      status: 'active',
      phases: planPhases(start, weeks),
    }
    projects.value = [project, ...projects.value]
    return project
  }

  function updateProject(id: string, changes: Partial<ProjectDraft>): void {
    projects.value = projects.value.map((project) =>
      project.id === id ? { ...project, ...changes } : project,
    )
  }

  function setStatus(id: string, status: ProjectStatus): void {
    projects.value = projects.value.map((project) =>
      project.id === id ? { ...project, status } : project,
    )
  }

  /**
   * Aşamanın tarihlerini değiştirir; bitişi ne kadar kaydıysa açık görevleri de o kadar kayar.
   * `withNext` verilirse sonraki aşamalar ve görevleri de aynı kadar ötelenir.
   */
  function savePhase(projectId: string, phase: Phase, withNext: boolean): void {
    const phases = findProject(projectId)?.phases ?? []
    const index = phases.findIndex(({ id }) => id === phase.id)
    const current = phases[index]
    if (!current) return
    const days = daysBetween(current.end, phase.end)
    const next = phases.map((item, i): Phase => {
      if (i === index) return phase
      if (i < index || !withNext) return item
      return { ...item, start: shiftDate(item.start, days), end: shiftDate(item.end, days) }
    })
    const shifted = new Set(
      phases.filter((_, i) => i === index || (withNext && i > index)).map(({ id }) => id),
    )
    projects.value = projects.value.map((project) =>
      project.id === projectId ? { ...project, phases: next } : project,
    )
    tasks.value = tasks.value.map((task) =>
      task.projectId === projectId && task.status !== 'done' && shifted.has(task.phase)
        ? { ...task, due: shiftDate(task.due, days) }
        : task,
    )
  }

  /** Geri alma: o anki kayıtlar saklanır, dönen işlev onlara döner. */
  function snapshot(): () => void {
    const saved = [projects.value, tasks.value] as const
    return () => {
      ;[projects.value, tasks.value] = saved
    }
  }

  return {
    today,
    members,
    projects,
    tasks,
    openTasks,
    findProject,
    memberName,
    tasksOf,
    saveTask,
    moveTask,
    toggleTask,
    assignTask,
    removeTask,
    addProject,
    updateProject,
    setStatus,
    savePhase,
    snapshot,
  }
})
