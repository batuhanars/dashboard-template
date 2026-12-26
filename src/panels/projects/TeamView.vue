<script setup lang="ts">
import { Gauge, Hourglass, TriangleAlert } from 'lucide-vue-next'
import { formatDayMonth, formatNumber, formatShare } from '@/lib/format'
import MemberTasks from './components/MemberTasks.vue'
import TaskSheet from './components/TaskSheet.vue'
import { useTaskEditor } from './components/useTaskEditor'
import { CAPACITY, useWorkload } from './components/useWorkload'

const { t } = useI18n()
const editor = useTaskEditor()
const { weeks, rows, selectedMember, selectedWeek, selectedTasks, select, kpis } = useWorkload()
const weekColumns = computed(() =>
  weeks.value.map((week, i) => ({
    id: week,
    label: i ? formatDayMonth(week) : t('projects.team.thisWeek'),
  })),
)
const loadRows = computed(() =>
  rows.value.map(({ id, name, role, cells }) => ({
    id,
    name,
    hint: t(`projects.role.${role}`),
    values: cells.map(({ hours }) => hours),
  })),
)
const hoursText = (value: number) => t('projects.hours', { count: formatNumber(Math.round(value)) })
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-xl font-bold tracking-tight">{{ $t('projects.nav.team') }}</h1>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('projects.team.subtitle') }}</p>
    </div>
    <div class="grid gap-4 sm:grid-cols-3">
      <StatCard
        :label="$t('projects.team.kpi.load')"
        :value="kpis.load"
        :format="(value: number) => formatShare(Math.round(value))"
        :icon="Gauge"
      />
      <StatCard :label="$t('projects.team.kpi.over')" :value="kpis.over" :icon="TriangleAlert" />
      <StatCard
        :label="$t('projects.team.kpi.free')"
        :value="kpis.free"
        :format="hoursText"
        :icon="Hourglass"
      />
    </div>
    <div class="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <LoadGrid
        :title="$t('projects.team.workload')"
        :subtitle="$t('projects.team.workloadDesc', { count: CAPACITY })"
        :heading="$t('projects.team.member')"
        :columns="weekColumns"
        :rows="loadRows"
        :capacity="CAPACITY"
        :format="hoursText"
        :selected-row="selectedMember?.id"
        :selected-column="selectedWeek"
        @select="select"
      />
      <MemberTasks
        v-if="selectedMember"
        :member="selectedMember"
        :tasks="selectedTasks"
        :week="selectedWeek"
        :team="rows"
        @edit="editor.edit"
      />
    </div>
    <TaskSheet :editor="editor" />
  </div>
</template>
