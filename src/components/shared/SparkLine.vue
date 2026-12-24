<script setup lang="ts">
const props = defineProps<{ points: number[] }>()

const WIDTH = 100
const HEIGHT = 32
const PADDING = 3

const line = computed(() => {
  const min = Math.min(...props.points)
  const span = Math.max(...props.points) - min || 1
  const step = WIDTH / Math.max(props.points.length - 1, 1)
  return props.points
    .map((point, i) => {
      const y = HEIGHT - PADDING - ((point - min) / span) * (HEIGHT - PADDING * 2)
      return `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(2)},${y.toFixed(2)}`
    })
    .join(' ')
})
</script>

<template>
  <svg
    v-if="points.length > 1"
    :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
    preserveAspectRatio="none"
    class="text-chart-1 h-8 w-full"
    aria-hidden="true"
  >
    <path :d="`${line} L${WIDTH},${HEIGHT} L0,${HEIGHT} Z`" fill="currentColor" class="area" />
    <path
      :d="line"
      fill="none"
      stroke="currentColor"
      stroke-width="1.75"
      stroke-linejoin="round"
      vector-effect="non-scaling-stroke"
      class="line"
    />
  </svg>
</template>

<style scoped>
.area {
  opacity: 0.1;
  animation: fade 0.6s 0.5s ease-out backwards;
}
.line {
  animation: reveal 1.1s cubic-bezier(0.25, 1, 0.5, 1) backwards;
}
@keyframes reveal {
  from {
    clip-path: inset(-10% 100% -10% 0);
  }
  to {
    clip-path: inset(-10% 0 -10% 0);
  }
}
@keyframes fade {
  from {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .area,
  .line {
    animation: none;
  }
}
</style>
