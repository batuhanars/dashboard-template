import { foldText } from '@/lib/search'
import { PHASES, phaseColor, PROJECT_STATUSES, projectEnd, type ProjectStatus } from '../projects'
import { useProjectsStore } from '../store'
import { progressOf } from '../tasks'
import { useProjectSummary, type ProjectSummary } from './useProjectSummary'

export const VIEWS = ['cards', 'timeline'] as const
export type ProjectsViewMode = (typeof VIEWS)[number]

export function useProjectsPage() {
  const { t } = useI18n()
  const store = useProjectsStore()
  const summarize = useProjectSummary()
  const { param, patch, search } = useListQuery()

  const filter = computed<ProjectStatus>({
    get: () => PROJECT_STATUSES.find((value) => value === param('tab')) ?? 'active',
    set: (value) => patch({ tab: value === 'active' ? undefined : value }),
  })
  const view = computed<ProjectsViewMode>({
    get: () => VIEWS.find((value) => value === param('view')) ?? 'cards',
    set: (value) => patch({ view: value === 'cards' ? undefined : value }),
  })

  const found = computed(() => {
    const query = foldText(search.value.trim())
    return store.projects.filter(({ name, client }) =>
      foldText(`${name} ${client}`).includes(query),
    )
  })
  const projects = computed(() =>
    found.value
      .filter(({ status }) => status === filter.value)
      .map(summarize)
      .sort((a, b) => projectEnd(a).localeCompare(projectEnd(b))),
  )

  const rows = computed(() =>
    projects.value.map((project) => ({
      id: project.id,
      to: { name: 'projects-project', params: { id: project.id } },
      name: project.name,
      hint: project.client,
      bars: phaseBars(project),
    })),
  )
  function phaseBars({ id: projectId, phases }: ProjectSummary) {
    const tasks = store.tasksOf(projectId)
    return PHASES.flatMap((id) => {
      const phase = phases.find((item) => item.id === id)
      const progress = progressOf(tasks.filter((task) => task.phase === id))
      if (!phase) return []
      const label = t(`projects.phase.${id}`)
      return [{ ...phase, phase: id, color: phaseColor[id], progress, label }]
    })
  }

  return {
    filter,
    view,
    search,
    projects,
    rows,
    counts: computed(() =>
      PROJECT_STATUSES.map((value) => ({
        value,
        count: found.value.filter(({ status }) => status === value).length,
      })),
    ),
  }
}
