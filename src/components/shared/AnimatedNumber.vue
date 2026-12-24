<script setup lang="ts">
import { formatNumber } from '@/lib/format'

const props = withDefaults(
  defineProps<{
    value: number
    format?: (value: number) => string
  }>(),
  { format: undefined },
)

const current = useCountUp(() => props.value)
const formatter = computed(() => props.format ?? ((n: number) => formatNumber(Math.round(n))))
</script>

<template>
  <span>
    <span aria-hidden="true">{{ formatter(current) }}</span>
    <span class="sr-only">{{ formatter(value) }}</span>
  </span>
</template>
