<script setup lang="ts">
import type { GanttBar, GanttRow } from '@/composables/useGantt'
import { PHASES, phaseColor, type PhaseId } from '../projects'
import { useProjectsStore } from '../store'

export type PhaseBar = GanttBar & { phase: PhaseId }

/** Aşama renkleri ve bugün çizgisi hazır zaman çizelgesi */
defineProps<{ rows: readonly GanttRow<PhaseBar>[] }>()
defineEmits<{ select: [row: GanttRow<PhaseBar>, bar: PhaseBar] }>()

const { t } = useI18n()
const store = useProjectsStore()
const legend = computed(() =>
  PHASES.map((phase) => ({ label: t(`projects.phase.${phase}`), color: phaseColor[phase] })),
)
</script>

<template>
  <GanttChart
    :rows="rows"
    :today="store.today"
    :legend="legend"
    :hint="$t('projects.timeline.hint')"
    @select="(row, bar) => $emit('select', row, bar)"
  />
</template>
