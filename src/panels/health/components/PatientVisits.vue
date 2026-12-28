<script setup lang="ts">
import { formatDate } from '@/lib/format'
import type { Tone } from '@/lib/tones'
import type { Visit, VisitStatus } from '../visits'
import { useHealthLabels } from './useHealthLabels'

const PAGE_COUNT = 5

const props = defineProps<{ visits: readonly Visit[] }>()
const { doctorName } = useHealthLabels()
const expanded = ref(false)
const shown = computed(() => (expanded.value ? props.visits : props.visits.slice(0, PAGE_COUNT)))

const statusTone: Record<VisitStatus, Tone> = {
  waiting: 'neutral',
  exam: 'info',
  lab: 'warning',
  done: 'success',
  left: 'neutral',
}
</script>

<template>
  <PanelCard :title="$t('health.patient.visits')" flush>
    <ol v-if="visits.length" class="divide-border/60 divide-y border-t">
      <li v-for="visit in shown" :key="visit.id" class="flex flex-wrap gap-x-5 gap-y-1 px-5 py-3.5">
        <p class="text-muted-foreground w-24 shrink-0 text-sm tabular-nums">
          {{ formatDate(visit.day) }}
        </p>
        <div class="min-w-48 flex-1 text-sm">
          <div class="flex flex-wrap items-center gap-2">
            <p class="font-medium">{{ $t(`health.complaint.${visit.complaint}`) }}</p>
            <StatusBadge v-if="visit.status !== 'done'" :tone="statusTone[visit.status]">
              {{ $t(`health.stage.${visit.status}`) }}
            </StatusBadge>
          </div>
          <p class="text-muted-foreground text-xs">{{ doctorName(visit.doctorId) }}</p>
          <p v-if="visit.note" class="mt-1 break-words">{{ visit.note }}</p>
        </div>
      </li>
    </ol>
    <p v-else class="text-muted-foreground border-t px-5 py-6 text-center text-sm">
      {{ $t('health.patient.noVisits') }}
    </p>
    <div v-if="visits.length > PAGE_COUNT" class="border-t p-2">
      <Button variant="ghost" size="sm" class="w-full" @click="expanded = !expanded">
        {{
          expanded
            ? $t('health.patient.showLess')
            : $t('health.patient.showAll', { count: visits.length })
        }}
      </Button>
    </div>
  </PanelCard>
</template>
