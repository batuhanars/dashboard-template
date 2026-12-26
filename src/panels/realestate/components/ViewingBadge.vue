<script setup lang="ts">
import { useRealEstateStore } from '../store'
import { outcomeTone, type Viewing } from '../viewings'

/** Sonuç girildiyse sonucu; girilmediyse planlı mı, sonuç mu bekliyor onu gösterir. */
const props = defineProps<{ viewing: Viewing }>()
const store = useRealEstateStore()
const isPast = computed(() => props.viewing.at < store.now)
</script>

<template>
  <StatusBadge v-if="viewing.outcome" :tone="outcomeTone[viewing.outcome]">
    {{ $t(`realestate.outcome.${viewing.outcome}`) }}
  </StatusBadge>
  <StatusBadge v-else :tone="isPast ? 'warning' : 'info'">
    {{ $t(isPast ? 'realestate.viewing.awaiting' : 'realestate.viewing.planned') }}
  </StatusBadge>
</template>
