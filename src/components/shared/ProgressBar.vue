<script setup lang="ts">
import type { Tone } from '@/lib/tones'
import { toneBarClass } from '@/lib/tones'

const props = withDefaults(defineProps<{ value: number; label: string; tone?: Tone }>(), {
  tone: 'info',
})

const clamped = computed(() => Math.min(Math.max(props.value, 0), 100))
</script>

<template>
  <div
    role="progressbar"
    :aria-label="label"
    :aria-valuenow="clamped"
    aria-valuemin="0"
    aria-valuemax="100"
    class="bg-muted h-2 w-full overflow-hidden rounded-full"
  >
    <div
      class="bar h-full rounded-full transition-[width] duration-500"
      :class="toneBarClass[tone]"
      :style="{ width: `${clamped}%` }"
    />
  </div>
</template>

<style scoped>
.bar {
  animation: grow 1s cubic-bezier(0.25, 1, 0.5, 1) backwards;
}
@keyframes grow {
  from {
    width: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .bar {
    animation: none;
  }
}
</style>
