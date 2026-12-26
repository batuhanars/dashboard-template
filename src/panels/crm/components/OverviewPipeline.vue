<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import type { CrmOverview } from './useCrmOverview'

const props = defineProps<{ overview: CrmOverview }>()
const { stages } = props.overview
const max = computed(() => Math.max(1, ...stages.value.map(({ value }) => value)))
</script>

<template>
  <PanelCard
    :title="$t('crm.overview.pipeline')"
    :subtitle="$t('crm.overview.pipelineDesc')"
    content-class="space-y-5"
  >
    <template #actions>
      <RouterLink
        :to="{ name: 'crm-deals' }"
        class="text-primary text-xs font-medium hover:underline"
      >
        {{ $t('crm.overview.openBoard') }}
      </RouterLink>
    </template>
    <div v-for="item in stages" :key="item.stage">
      <div class="flex items-baseline gap-2 text-sm">
        <span class="size-2 rounded-full" :class="item.dotClass" />
        <span class="font-medium">{{ $t(`crm.stage.${item.stage}`) }}</span>
        <span class="text-muted-foreground text-xs tabular-nums">{{ item.count }}</span>
        <span class="ml-auto font-semibold tabular-nums">{{ formatCurrency(item.value) }}</span>
      </div>
      <ProgressBar
        class="mt-2"
        :value="(item.value / max) * 100"
        :label="$t(`crm.stage.${item.stage}`)"
      />
    </div>
  </PanelCard>
</template>
