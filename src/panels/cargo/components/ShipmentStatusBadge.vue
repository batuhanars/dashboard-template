<script setup lang="ts">
import { statusTone, type ShipmentStatus } from '../shipments'

defineProps<{ status: ShipmentStatus }>()
</script>

<template>
  <StatusBadge :tone="statusTone[status]">{{ $t(`cargo.status.${status}`) }}</StatusBadge>
</template>
