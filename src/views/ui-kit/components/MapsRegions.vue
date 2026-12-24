<script setup lang="ts">
import { formatPercent } from '@/lib/format'
import type { TurkeyRegion } from '@/lib/turkey-provinces'
import type { RegionTotal } from './useProvinceMap'

defineProps<{
  regions: RegionTotal[]
  active: TurkeyRegion | null
  format: (value: number) => string
}>()
const emit = defineEmits<{ toggle: [region: TurkeyRegion] }>()
</script>

<template>
  <PanelCard
    :title="$t('uiKit.maps.regions')"
    :subtitle="$t('uiKit.maps.regionsDesc')"
    flush
    content-class="pb-2"
  >
    <button
      v-for="item in regions"
      :key="item.key"
      type="button"
      class="hover:bg-muted/50 grid w-full grid-cols-[1fr_auto_3.5rem] items-center gap-x-2 gap-y-1.5 px-5 py-2 text-left text-sm transition-colors"
      :class="active === item.key && 'bg-muted/60'"
      :aria-pressed="active === item.key"
      @click="emit('toggle', item.key)"
    >
      <span class="truncate font-medium">{{ $t(`uiKit.maps.region.${item.key}`) }}</span>
      <span class="tabular-nums">{{ format(item.value) }}</span>
      <span class="text-muted-foreground text-right text-xs tabular-nums">
        {{ formatPercent(item.share) }}
      </span>
      <ProgressBar
        class="col-span-3"
        :value="item.share"
        :label="$t(`uiKit.maps.region.${item.key}`)"
      />
    </button>
  </PanelCard>
</template>
