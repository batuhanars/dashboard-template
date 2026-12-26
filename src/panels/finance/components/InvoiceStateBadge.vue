<script setup lang="ts">
import { invoiceTone, type InvoiceState } from '../invoices'

defineProps<{ state: InvoiceState }>()
</script>

<template>
  <StatusBadge :tone="invoiceTone[state]">{{ $t(`finance.state.${state}`) }}</StatusBadge>
</template>
