<script setup lang="ts">
import { statusMeta, type AppointmentStatus } from '../appointments'

defineProps<{ status: AppointmentStatus }>()
</script>

<template>
  <StatusBadge :tone="statusMeta[status].tone">{{ $t(`booking.status.${status}`) }}</StatusBadge>
</template>
