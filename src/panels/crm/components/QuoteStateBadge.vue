<script setup lang="ts">
import { quoteState, quoteTone, type Quote } from '../quotes'
import { useCrmStore } from '../store'

const props = defineProps<{ quote: Quote }>()
const store = useCrmStore()
const state = computed(() => quoteState(props.quote, store.today))
</script>

<template>
  <StatusBadge :tone="quoteTone[state]">{{ $t(`crm.quoteState.${state}`) }}</StatusBadge>
</template>
