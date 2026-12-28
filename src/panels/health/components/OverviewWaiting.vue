<script setup lang="ts">
import { ArrowRight, Armchair } from 'lucide-vue-next'
import StageTimer from './StageTimer.vue'
import { useHealthLabels } from './useHealthLabels'
import type { HealthOverview } from './useHealthOverview'

const props = defineProps<{ overview: HealthOverview }>()
const { waiting, openCount, lateCount, listCount } = props.overview
const { t } = useI18n()
const { doctorName, patientName } = useHealthLabels()

const subtitle = computed(() => {
  const open = t('health.overview.openCount', { count: openCount.value })
  return lateCount.value
    ? `${open} · ${t('health.overview.lateCount', { count: lateCount.value })}`
    : open
})
</script>

<template>
  <PanelCard :title="$t('health.overview.waiting')" :subtitle="subtitle" flush>
    <template #actions>
      <Button as-child variant="ghost" size="sm" class="-mr-2">
        <RouterLink :to="{ name: 'health-flow' }">
          {{ $t('health.overview.openBoard') }}<ArrowRight />
        </RouterLink>
      </Button>
    </template>
    <ul v-if="waiting.length" class="divide-border/60 divide-y border-t">
      <li
        v-for="visit in waiting.slice(0, listCount)"
        :key="visit.id"
        class="flex items-center gap-3 px-5 py-2.5 text-sm"
      >
        <div class="min-w-0 flex-1">
          <p class="flex flex-wrap items-center gap-x-2 gap-y-1">
            <RouterLink
              :to="{ name: 'health-patient', params: { id: visit.patientId } }"
              class="font-medium hover:underline"
            >
              {{ patientName(visit.patientId) }}
            </RouterLink>
            <StatusBadge v-if="visit.priority" tone="danger">
              {{ $t('health.flow.priority') }}
            </StatusBadge>
          </p>
          <p class="text-muted-foreground truncate text-xs">
            {{ doctorName(visit.doctorId) }} · {{ $t(`health.complaint.${visit.complaint}`) }}
          </p>
        </div>
        <StageTimer :visit="visit" />
      </li>
    </ul>
    <EmptyState v-else :icon="Armchair" :title="$t('health.overview.noWaiting')" />
  </PanelCard>
</template>
