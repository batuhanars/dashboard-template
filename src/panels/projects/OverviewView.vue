<script setup lang="ts">
import type { ChartData } from 'chart.js'
import {
  CircleAlert,
  CircleCheckBig,
  Eye,
  FolderKanban,
  ListTodo,
  Loader,
  Plus,
} from 'lucide-vue-next'
import { formatBucket, formatNumber } from '@/lib/format'
import OverviewMilestones from './components/OverviewMilestones.vue'
import OverviewProgress from './components/OverviewProgress.vue'
import OverviewTasks from './components/OverviewTasks.vue'
import ProjectSheet from './components/ProjectSheet.vue'
import { useProjectsOverview } from './components/useProjectsOverview'

const { t, locale } = useI18n()
const { colors } = useChartTheme()
const overview = useProjectsOverview()
const { kpis, weeks, doneByWeek, dueByWeek, statuses } = overview
const creating = ref(false)

const chart = computed<ChartData>(() => ({
  labels: weeks.value.map((week) => formatBucket(week, 'day', locale.value)),
  datasets: [
    {
      label: t('projects.overview.planned'),
      data: dueByWeek.value,
      backgroundColor: colors.value.muted,
      maxBarThickness: 16,
      borderRadius: 3,
    },
    {
      label: t('projects.overview.completed'),
      data: doneByWeek.value,
      backgroundColor: colors.value.series1,
      maxBarThickness: 16,
      borderRadius: 3,
    },
  ],
}))
const chartConfig = { legend: true, formatValue: formatNumber }

const segments = computed(() => {
  const { muted, series1, series4, series3 } = colors.value
  const look = {
    todo: { color: muted, icon: ListTodo },
    doing: { color: series1, icon: Loader },
    review: { color: series4, icon: Eye },
    done: { color: series3, icon: CircleCheckBig },
  }
  return statuses.value.map(({ status, count }) => ({
    label: t(`projects.taskStatus.${status}`),
    value: count,
    ...look[status],
  }))
})
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('projects.overview.title') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('projects.overview.subtitle') }}</p>
      </div>
      <Button @click="creating = true"><Plus />{{ $t('projects.edit.new') }}</Button>
    </div>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        :label="$t('projects.overview.kpi.active')"
        :value="kpis.active"
        :icon="FolderKanban"
      />
      <StatCard :label="$t('projects.overview.kpi.open')" :value="kpis.open" :icon="ListTodo" />
      <StatCard :label="$t('projects.overview.kpi.late')" :value="kpis.late" :icon="CircleAlert" />
      <StatCard
        :label="$t('projects.overview.kpi.done')"
        :value="kpis.done.value"
        :delta-pct="kpis.done.change"
        :delta-label="$t('projects.overview.vsLastWeek')"
        :icon="CircleCheckBig"
      />
    </div>
    <div class="grid gap-5 xl:grid-cols-3">
      <ChartCard
        class="xl:col-span-2"
        :title="$t('projects.overview.weekly')"
        :subtitle="$t('projects.overview.weeklyDesc')"
        type="bar"
        height="h-64"
        :data="chart"
        :config="chartConfig"
      />
      <DonutCard
        :title="$t('projects.overview.statuses')"
        :subtitle="$t('projects.overview.statusesDesc')"
        :segments="segments"
        :total-label="$t('projects.overview.taskLabel')"
      />
    </div>
    <OverviewProgress :overview="overview" />
    <div class="grid items-start gap-5 lg:grid-cols-2">
      <OverviewTasks :overview="overview" />
      <OverviewMilestones :overview="overview" />
    </div>
    <ProjectSheet v-model:open="creating" />
  </div>
</template>
