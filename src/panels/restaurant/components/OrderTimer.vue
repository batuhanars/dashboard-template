<script setup lang="ts">
import { Timer } from 'lucide-vue-next'
import { toneClass } from '@/lib/tones'
import { orderTimer, type Order } from '../orders'
import { useRestaurantStore } from '../store'

/** Bekleme süresi; geciktikçe rengi değişir. */
const props = defineProps<{ order: Order }>()
const store = useRestaurantStore()
const timer = computed(() => orderTimer(props.order, store.now))
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums"
    :class="toneClass[timer.tone]"
  >
    <Timer class="size-3" aria-hidden="true" />
    {{ $t('restaurant.minutes', { count: timer.minutes }) }}
    <span v-if="timer.tone === 'danger'" class="sr-only">{{ $t('restaurant.late') }}</span>
  </span>
</template>
