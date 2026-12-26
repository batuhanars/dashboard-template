<script setup lang="ts">
import { CalendarCheck, CalendarDays, Clock, SearchX, UserRound } from 'lucide-vue-next'
import { formatDate, formatNumber } from '@/lib/format'
import PhaseSheet from './components/PhaseSheet.vue'
import PhaseTasks from './components/PhaseTasks.vue'
import ProjectHeader from './components/ProjectHeader.vue'
import ProjectTeam from './components/ProjectTeam.vue'
import ProjectTimeline from './components/ProjectTimeline.vue'
import TaskSheet from './components/TaskSheet.vue'
import { usePhaseEditor } from './components/usePhaseEditor'
import { useProjectSummary } from './components/useProjectSummary'
import { useTaskEditor } from './components/useTaskEditor'
import { phaseColor, projectEnd, projectStart } from './projects'
import { useProjectsStore } from './store'
import { progressOf, totalHours } from './tasks'

const { t } = useI18n()
const route = useRoute()
const store = useProjectsStore()
const summarize = useProjectSummary()
const taskEditor = useTaskEditor()
const phaseEditor = usePhaseEditor()

const project = computed(() => {
  const found = store.findProject(String(route.params.id))
  return found && summarize(found)
})
const tasks = computed(() => (project.value ? store.tasksOf(project.value.id) : []))
const phases = computed(() =>
  (project.value?.phases ?? []).map((phase) => ({
    phase,
    tasks: tasks.value.filter((task) => task.phase === phase.id),
  })),
)
const rows = computed(() =>
  phases.value.map(({ phase, tasks: items }) => {
    const label = t(`projects.phase.${phase.id}`)
    const progress = progressOf(items)
    return {
      id: phase.id,
      name: label,
      hint: t('projects.taskCount', items.length),
      bars: [{ ...phase, phase: phase.id, color: phaseColor[phase.id], label, progress }],
    }
  }),
)
const details = computed(() => {
  if (!project.value) return []
  const left = totalHours(tasks.value.filter(({ status }) => status !== 'done'))
  return [
    {
      key: 'lead',
      icon: UserRound,
      label: t('projects.lead'),
      text: store.memberName(project.value.leadId),
    },
    {
      key: 'start',
      icon: CalendarDays,
      label: t('projects.edit.start'),
      text: formatDate(projectStart(project.value)),
    },
    {
      key: 'end',
      icon: CalendarCheck,
      label: t('projects.detail.end'),
      text: formatDate(projectEnd(project.value)),
    },
    {
      key: 'hours',
      icon: Clock,
      label: t('projects.detail.hoursLeft'),
      text: t('projects.detail.hoursOf', {
        left: formatNumber(left),
        total: formatNumber(totalHours(tasks.value)),
      }),
    },
  ]
})
</script>

<template>
  <div v-if="project" class="space-y-5">
    <ProjectHeader :project="project" @add-task="taskEditor.create({ projectId: project.id })" />
    <PanelCard flush class="overflow-hidden">
      <ProjectTimeline
        :key="project.id"
        :rows="rows"
        @select="(_, bar) => project && phaseEditor.edit(project.id, bar.phase)"
      />
    </PanelCard>
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <PanelCard :title="$t('projects.nav.tasks')" flush class="overflow-hidden">
        <PhaseTasks
          v-for="item in phases"
          :key="item.phase.id"
          :phase="item.phase"
          :tasks="item.tasks"
          @edit="taskEditor.edit"
          @add="taskEditor.create({ projectId: project.id, phase: item.phase.id })"
        />
      </PanelCard>
      <div class="space-y-5">
        <PanelCard>
          <RadialGauge
            class="mx-auto mb-5"
            :value="project.progress"
            :label="$t('projects.progress')"
          />
          <DetailList :items="details" />
        </PanelCard>
        <ProjectTeam :tasks="tasks" />
      </div>
    </div>
    <TaskSheet :editor="taskEditor" />
    <PhaseSheet :editor="phaseEditor" />
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="SearchX"
      :title="$t('projects.detail.notFound')"
      :description="$t('projects.detail.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'projects-list' }">{{ $t('projects.nav.list') }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
