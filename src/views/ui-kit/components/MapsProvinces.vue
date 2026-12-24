<script setup lang="ts">
import type { ProvinceMetric } from '@/lib/mocks/data/provinces'
import { PROVINCE_METRICS } from '@/lib/mocks/data/provinces'

defineProps<{
  values: Record<number, number>
  format: (value: number) => string
  highlighted: number[] | null
}>()
const metric = defineModel<ProvinceMetric>('metric', { required: true })
const selected = defineModel<number | null>('selected', { required: true })
</script>

<template>
  <PanelCard :title="$t('uiKit.maps.provinces')" :subtitle="$t('uiKit.maps.provincesDesc')">
    <template #actions>
      <div class="bg-muted flex items-center gap-0.5 rounded-lg p-1">
        <button
          v-for="item in PROVINCE_METRICS"
          :key="item"
          type="button"
          class="rounded-md px-3 py-1 text-xs font-medium transition-colors"
          :class="
            metric === item
              ? 'bg-card text-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          "
          :aria-pressed="metric === item"
          @click="metric = item"
        >
          {{ $t(`uiKit.maps.metric.${item}`) }}
        </button>
      </div>
    </template>
    <TurkeyMap
      v-model:selected="selected"
      :values="values"
      :format="format"
      :highlighted="highlighted"
      :label="$t('uiKit.maps.mapLabel', { metric: $t(`uiKit.maps.metric.${metric}`) })"
    />
  </PanelCard>
</template>
