<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import type { FinanceOverview } from './useFinanceOverview'

const props = defineProps<{ overview: FinanceOverview }>()
const { aging } = props.overview
const max = computed(() => Math.max(1, ...aging.value.map(({ value }) => value)))
</script>

<template>
  <PanelCard
    :title="$t('finance.overview.aging')"
    :subtitle="$t('finance.overview.agingDesc')"
    content-class="space-y-5"
  >
    <div v-for="item in aging" :key="item.key">
      <div class="flex items-baseline gap-2 text-sm">
        <span class="font-medium">{{ $t(`finance.aging.${item.key}`) }}</span>
        <span class="text-muted-foreground text-xs tabular-nums">{{ item.count }}</span>
        <span class="ml-auto font-semibold tabular-nums">
          {{ formatCurrency(Math.round(item.value)) }}
        </span>
      </div>
      <ProgressBar
        class="mt-2"
        :value="(item.value / max) * 100"
        :tone="item.tone"
        :label="$t(`finance.aging.${item.key}`)"
      />
    </div>
  </PanelCard>
</template>
