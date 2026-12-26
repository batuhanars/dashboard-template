<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import type { CrmOverview } from './useCrmOverview'

const props = defineProps<{ overview: CrmOverview }>()
const { goal } = props.overview
</script>

<template>
  <PanelCard
    :title="$t('crm.overview.goal')"
    :subtitle="$t('crm.overview.goalDesc', { target: formatCurrency(goal.target) })"
    content-class="flex flex-col items-center gap-6"
  >
    <RadialGauge :value="goal.progress" :label="$t('crm.overview.reached')" />
    <dl class="w-full space-y-2.5 text-sm">
      <div class="flex justify-between gap-3">
        <dt class="text-muted-foreground">{{ $t('crm.overview.wonSeries') }}</dt>
        <dd class="font-semibold tabular-nums">{{ formatCurrency(goal.won) }}</dd>
      </div>
      <div class="flex justify-between gap-3">
        <dt class="text-muted-foreground">{{ $t('crm.overview.remaining') }}</dt>
        <dd class="font-semibold tabular-nums">{{ formatCurrency(goal.remaining) }}</dd>
      </div>
      <div class="flex justify-between gap-3">
        <dt class="text-muted-foreground">{{ $t('crm.overview.expectedMonth') }}</dt>
        <dd class="font-semibold tabular-nums">{{ formatCurrency(goal.expected) }}</dd>
      </div>
    </dl>
  </PanelCard>
</template>
