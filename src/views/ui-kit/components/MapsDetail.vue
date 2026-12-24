<script setup lang="ts">
import { MapPin } from 'lucide-vue-next'
import { formatPercent } from '@/lib/format'
import { turkeyProvinces } from '@/lib/turkey-provinces'
import type { ProvinceDetail } from './useProvinceMap'

defineProps<{ detail: ProvinceDetail | null }>()
const selected = defineModel<number | null>('selected', { required: true })

const byName = [...turkeyProvinces].sort((a, b) => a.name.localeCompare(b.name, 'tr'))
const choice = computed({
  get: () => (selected.value === null ? '' : String(selected.value)),
  set: (value: string) => (selected.value = value ? Number(value) : null),
})
</script>

<template>
  <PanelCard :title="$t('uiKit.maps.detail')">
    <Select v-model="choice">
      <SelectTrigger class="w-full" :aria-label="$t('uiKit.maps.choose')">
        <SelectValue :placeholder="$t('uiKit.maps.choose')" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem v-for="item in byName" :key="item.plate" :value="String(item.plate)">
          {{ item.name }}
        </SelectItem>
      </SelectContent>
    </Select>
    <div v-if="detail" class="mt-4" aria-live="polite">
      <p class="text-lg font-bold tracking-tight">{{ detail.name }}</p>
      <p class="text-muted-foreground text-xs">
        {{ $t(`uiKit.maps.region.${detail.region}`) }} ·
        {{ $t('uiKit.maps.rank', { rank: detail.rank, share: formatPercent(detail.share) }) }}
      </p>
      <dl class="mt-4 space-y-2.5 text-sm">
        <div
          v-for="item in detail.metrics"
          :key="item.key"
          class="flex items-baseline justify-between gap-3"
        >
          <dt class="text-muted-foreground">{{ $t(`uiKit.maps.metric.${item.key}`) }}</dt>
          <dd class="font-semibold tabular-nums">
            <AnimatedNumber
              :value="item.value"
              :format="(value: number) => item.format(Math.round(value))"
            />
          </dd>
        </div>
      </dl>
    </div>
    <EmptyState v-else :icon="MapPin" :title="$t('uiKit.maps.emptyDetail')" />
  </PanelCard>
</template>
