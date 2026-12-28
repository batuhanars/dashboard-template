<script setup lang="ts">
import { formatDayMonth } from '@/lib/format'
import { levelTone, type LabRow } from '../labs'
import RangeBar from './RangeBar.vue'
import { useHealthLabels } from './useHealthLabels'

/** Tahlil değerleri: adı, normal aralıktaki yeri, değeri ve önceki sonucu. */
defineProps<{ rows: readonly LabRow[]; previousAt: string | null }>()

const { t } = useI18n()
const { valueText, referenceText } = useHealthLabels()

const barLabel = ({ test, value, level }: LabRow) =>
  t('health.lab.barLabel', {
    test: t(`health.test.${test.id}`),
    value: `${valueText(test, value)} ${test.unit}`,
    reference: referenceText(test),
    level: t(`health.level.${level}`),
  })
</script>

<template>
  <ul class="divide-border/60 divide-y">
    <li
      v-for="row in rows"
      :key="row.test.id"
      class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 px-5 py-3.5 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)_9rem]"
    >
      <div class="min-w-0">
        <p class="text-sm font-medium">{{ $t(`health.test.${row.test.id}`) }}</p>
        <p class="text-muted-foreground text-xs tabular-nums">
          {{ $t('health.lab.normal', { range: referenceText(row.test) }) }}
        </p>
      </div>
      <RangeBar
        class="order-last col-span-2 sm:order-none sm:col-span-1"
        :value="row.value"
        :low="row.test.low"
        :high="row.test.high"
        :previous="row.previous"
        :tone="levelTone[row.level]"
        :label="barLabel(row)"
      />
      <div class="text-right">
        <p class="text-sm tabular-nums">
          <span class="font-semibold">{{ valueText(row.test, row.value) }}</span>
          <span class="text-muted-foreground text-xs"> {{ row.test.unit }}</span>
        </p>
        <StatusBadge v-if="row.level !== 'normal'" class="mt-1" :tone="levelTone[row.level]">
          {{ $t(`health.level.${row.level}`) }}
        </StatusBadge>
        <p
          v-if="row.previous !== null && previousAt"
          class="text-muted-foreground mt-0.5 text-xs tabular-nums"
        >
          {{ formatDayMonth(previousAt) }}: {{ valueText(row.test, row.previous) }}
        </p>
      </div>
    </li>
  </ul>
</template>
