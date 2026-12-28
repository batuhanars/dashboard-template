<script setup lang="ts">
import { toneBarClass, type Tone } from '@/lib/tones'

/** Değerin normal aralığın neresinde durduğunu gösterir; içi boş nokta önceki değerdir. */
const props = withDefaults(
  defineProps<{
    value: number
    /** Tek yönlü sınırda diğeri null olur. */
    low: number | null
    high: number | null
    previous?: number | null
    tone?: Tone
    /** Ekran okuyucunun okuduğu cümle */
    label: string
  }>(),
  { previous: null, tone: 'success' },
)

/** Aralığın iki yanında bırakılan pay, aralık genişliğine oranla */
const MARGIN = 0.75
/** Uçtaki işaret çubuğun dışına taşmaz. */
const EDGE = 2

const scale = computed(() => {
  const low = props.low ?? 0
  const high = props.high ?? low * 2
  const margin = (high - low) * MARGIN
  const values = [props.value, props.previous ?? props.value]
  // Aralığın çok dışındaki değer de çubukta görünür
  const min = Math.min(props.low === null ? 0 : Math.max(0, low - margin), ...values)
  const max = Math.max(props.high === null ? high : high + margin, ...values)
  return { min, span: max - min || 1 }
})
const share = (value: number) => ((value - scale.value.min) / scale.value.span) * 100
const markerAt = (value: number) => `${Math.min(100 - EDGE, Math.max(EDGE, share(value)))}%`

const zone = computed(() => {
  const start = props.low === null ? 0 : share(props.low)
  const end = props.high === null ? 100 : share(props.high)
  return { left: `${start}%`, width: `${end - start}%` }
})
</script>

<template>
  <div role="img" :aria-label="label" class="relative h-5">
    <div
      class="bg-muted absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-full"
    >
      <div class="bg-chart-success/35 absolute inset-y-0" :style="zone" />
    </div>
    <span
      v-if="previous !== null"
      class="border-muted-foreground bg-card absolute top-1/2 size-2.5 -translate-1/2 rounded-full border-2"
      :style="{ left: markerAt(previous) }"
    />
    <span
      class="ring-card absolute top-1/2 h-4.5 w-1.5 -translate-1/2 rounded-full ring-2 transition-[left] duration-500 motion-reduce:transition-none"
      :class="toneBarClass[tone]"
      :style="{ left: markerAt(value) }"
    />
  </div>
</template>
