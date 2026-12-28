<script setup lang="ts">
import { Timer } from 'lucide-vue-next'
import { toneClass } from '@/lib/tones'
import { useHealthStore } from '../store'
import { stageTimer, type Visit } from '../visits'

/** Hastanın bulunduğu aşamadaki süresi; uzadıkça rengi değişir. */
const props = defineProps<{ visit: Visit }>()
const store = useHealthStore()
const timer = computed(() => stageTimer(props.visit, store.now))
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums"
    :class="toneClass[timer.tone]"
  >
    <Timer class="size-3" aria-hidden="true" />
    {{ $t('health.minutes', { count: timer.minutes }) }}
    <span v-if="timer.tone === 'danger'" class="sr-only">{{ $t('health.flow.late') }}</span>
  </span>
</template>
