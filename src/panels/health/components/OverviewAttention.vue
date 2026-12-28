<script setup lang="ts">
import { ArrowRight, FlaskConical } from 'lucide-vue-next'
import type { LabSummary } from '../labs'
import LabLevelBadge from './LabLevelBadge.vue'
import { useHealthLabels } from './useHealthLabels'
import type { HealthOverview } from './useHealthOverview'

const props = defineProps<{ overview: HealthOverview }>()
const { attention, listCount } = props.overview
const { t } = useI18n()
const { patientName, valueText } = useHealthLabels()

/** En dikkat çeken değer: `Potasyum 6,4 mmol/L` */
function headline({ abnormal }: LabSummary): string {
  const [row] = abnormal
  if (!row) return ''
  return `${t(`health.test.${row.test.id}`)} ${valueText(row.test, row.value)} ${row.test.unit}`
}
</script>

<template>
  <PanelCard
    :title="$t('health.overview.attention')"
    :subtitle="$t('health.overview.attentionDesc', { count: attention.length })"
    flush
  >
    <template #actions>
      <Button as-child variant="ghost" size="sm" class="-mr-2">
        <RouterLink :to="{ name: 'health-labs', query: { state: 'toReview' } }">
          {{ $t('health.overview.allLabs') }}<ArrowRight />
        </RouterLink>
      </Button>
    </template>
    <ul v-if="attention.length" class="divide-border/60 divide-y border-t">
      <li
        v-for="lab in attention.slice(0, listCount)"
        :key="lab.id"
        class="flex items-center gap-3 px-5 py-2.5 text-sm"
      >
        <div class="min-w-0 flex-1">
          <RouterLink
            :to="{ name: 'health-lab', params: { id: lab.id } }"
            class="font-medium hover:underline"
          >
            {{ patientName(lab.patientId) }}
          </RouterLink>
          <p class="text-muted-foreground truncate text-xs tabular-nums">{{ headline(lab) }}</p>
        </div>
        <LabLevelBadge :lab="lab" />
      </li>
    </ul>
    <EmptyState v-else :icon="FlaskConical" :title="$t('health.overview.noAttention')" />
  </PanelCard>
</template>
