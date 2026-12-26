<script setup lang="ts">
import { statusTone, type OrderStatus } from '../orders'

defineProps<{ status: OrderStatus }>()
</script>

<template>
  <StatusBadge :tone="statusTone[status]">{{ $t(`ecommerce.status.${status}`) }}</StatusBadge>
</template>
