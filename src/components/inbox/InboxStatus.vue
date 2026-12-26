<script setup lang="ts">
import { ticketTone, type TicketStatus } from '@/lib/tickets'

defineProps<{ status: TicketStatus }>()
</script>

<template>
  <StatusBadge :tone="ticketTone[status]">{{ $t(`inbox.status.${status}`) }}</StatusBadge>
</template>
