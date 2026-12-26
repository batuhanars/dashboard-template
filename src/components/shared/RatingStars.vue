<script setup lang="ts">
import { Star } from 'lucide-vue-next'
import { formatDecimal } from '@/lib/format'

const MAX_RATING = 5

/** Beş üzerinden puan; tam yıldıza yuvarlanır. */
const props = defineProps<{ rating: number }>()
const filled = computed(() => Math.round(props.rating))
</script>

<template>
  <span
    class="inline-flex shrink-0 gap-0.5"
    role="img"
    :aria-label="$t('common.rating.of', { rating: formatDecimal(rating), max: MAX_RATING })"
  >
    <Star
      v-for="star in MAX_RATING"
      :key="star"
      class="size-3.5"
      :class="star <= filled ? 'fill-chart-4 text-chart-4' : 'text-muted-foreground/40'"
    />
  </span>
</template>
