<script setup lang="ts">
import type { RankedProvince } from './useProvinceMap'

const props = defineProps<{ provinces: RankedProvince[]; format: (value: number) => string }>()
const selected = defineModel<number | null>('selected', { required: true })

const max = computed(() => props.provinces[0]?.value ?? 1)
</script>

<template>
  <PanelCard
    :title="$t('uiKit.maps.top')"
    :subtitle="$t('uiKit.maps.topDesc')"
    flush
    content-class="pb-2"
  >
    <button
      v-for="province in provinces"
      :key="province.plate"
      type="button"
      class="hover:bg-muted/50 grid w-full grid-cols-[1.5rem_1fr_auto] items-center gap-x-2 gap-y-1.5 px-5 py-2 text-left text-sm transition-colors"
      :class="selected === province.plate && 'bg-muted/60'"
      :aria-pressed="selected === province.plate"
      @click="selected = selected === province.plate ? null : province.plate"
    >
      <span class="text-muted-foreground text-xs tabular-nums">{{ province.rank }}</span>
      <span class="truncate font-medium">{{ province.name }}</span>
      <span class="tabular-nums">{{ format(province.value) }}</span>
      <ProgressBar
        class="col-span-2 col-start-2"
        :value="(province.value / max) * 100"
        :label="province.name"
      />
    </button>
  </PanelCard>
</template>
