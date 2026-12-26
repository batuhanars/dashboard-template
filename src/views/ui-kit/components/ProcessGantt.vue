<script setup lang="ts">
import dayjs from 'dayjs'
import { toast } from 'vue-sonner'
import type { GanttRow } from '@/composables/useGantt'
import type { ChartColor } from '@/lib/chart-colors'
import { shiftDate } from '@/lib/day'
import { formatDayMonth } from '@/lib/format'

const { t } = useI18n()
const today = dayjs().format('YYYY-MM-DD')

/** Günler bugüne göre verilir; örnek hiç eskimez. */
const STAGES: { key: string; color: ChartColor; from: number; to: number; progress: number }[] = [
  { key: 'plan', color: 5, from: -52, to: -38, progress: 100 },
  { key: 'design', color: 2, from: -37, to: -16, progress: 100 },
  { key: 'build', color: 1, from: -15, to: 20, progress: 45 },
  { key: 'test', color: 4, from: 14, to: 30, progress: 10 },
  { key: 'launch', color: 3, from: 31, to: 38, progress: 0 },
]
const legend = computed(() =>
  STAGES.map(({ key, color }) => ({ label: t(`uiKit.process.stage.${key}`), color })),
)
const rows = computed((): GanttRow[] =>
  STAGES.map(({ key, color, from, to, progress }) => ({
    id: key,
    name: t(`uiKit.process.stage.${key}`),
    hint: t('uiKit.process.days', { count: to - from + 1 }),
    bars: [
      {
        id: key,
        label: t(`uiKit.process.stage.${key}`),
        color,
        start: shiftDate(today, from),
        end: shiftDate(today, to),
        progress,
      },
    ],
  })),
)
</script>

<template>
  <PanelCard
    :title="$t('uiKit.process.gantt')"
    :subtitle="$t('uiKit.process.ganttDesc')"
    flush
    class="overflow-hidden"
  >
    <GanttChart
      class="border-t"
      :rows="rows"
      :today="today"
      :legend="legend"
      :hint="$t('uiKit.process.ganttHint')"
      @select="
        (_, bar) =>
          toast.info(`${bar.label}: ${formatDayMonth(bar.start)} – ${formatDayMonth(bar.end)}`)
      "
    />
  </PanelCard>
</template>
