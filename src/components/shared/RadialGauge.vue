<script setup lang="ts">
import { formatShare } from '@/lib/format'

const props = defineProps<{ value: number; label: string }>()

const RADIUS = 42
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const clamped = computed(() => Math.min(Math.max(props.value, 0), 100))
// Halka, sayaçla aynı değerden beslenir; ikisi birlikte dolar
const current = useCountUp(clamped)
</script>

<template>
  <div class="relative size-32" role="img" :aria-label="`${label}: ${formatShare(clamped)}`">
    <svg viewBox="0 0 100 100" class="size-full -rotate-90" aria-hidden="true">
      <circle cx="50" cy="50" :r="RADIUS" fill="none" stroke-width="8" class="stroke-muted" />
      <circle
        cx="50"
        cy="50"
        :r="RADIUS"
        fill="none"
        stroke-width="8"
        :stroke-linecap="current > 0 ? 'round' : 'butt'"
        class="stroke-chart-1"
        :stroke-dasharray="CIRCUMFERENCE"
        :stroke-dashoffset="CIRCUMFERENCE * (1 - current / 100)"
      />
    </svg>
    <div class="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
      <span class="text-xl font-bold tabular-nums">{{ formatShare(Math.round(current)) }}</span>
      <span class="text-muted-foreground max-w-20 truncate text-xs">{{ label }}</span>
    </div>
  </div>
</template>
