<script setup lang="ts">
import { formatDecimal, formatNumber } from '@/lib/format'

/** Ortalama puan ve yıldızlara dağılımı */
const props = defineProps<{
  /** Puan → kaç kişi verdi */
  counts: Record<number, number>
}>()

const RATINGS = [5, 4, 3, 2, 1]

const total = computed(() => RATINGS.reduce((sum, rating) => sum + countOf(rating), 0))
const average = computed(() =>
  total.value
    ? RATINGS.reduce((sum, rating) => sum + rating * countOf(rating), 0) / total.value
    : 0,
)
function countOf(rating: number): number {
  return props.counts[rating] ?? 0
}
</script>

<template>
  <div class="flex items-center gap-5">
    <div class="shrink-0 text-center">
      <p class="text-3xl font-bold tracking-tight tabular-nums">{{ formatDecimal(average) }}</p>
      <RatingStars :rating="average" />
      <p class="text-muted-foreground mt-1 text-xs">
        {{ $t('common.rating.count', { count: formatNumber(total) }, total) }}
      </p>
    </div>
    <ul class="min-w-0 flex-1 space-y-1.5">
      <li
        v-for="rating in RATINGS"
        :key="rating"
        class="flex items-center gap-2 text-xs tabular-nums"
      >
        <span class="w-2">{{ rating }}</span>
        <ProgressBar
          tone="warning"
          :value="total ? (countOf(rating) / total) * 100 : 0"
          :label="$t('common.rating.stars', { rating })"
        />
        <span class="text-muted-foreground min-w-5 text-right">
          {{ formatNumber(countOf(rating)) }}
        </span>
      </li>
    </ul>
  </div>
</template>
