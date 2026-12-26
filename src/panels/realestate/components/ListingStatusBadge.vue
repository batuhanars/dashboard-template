<script setup lang="ts">
import { statusTone, type Listing } from '../listings'

defineProps<{ listing: Pick<Listing, 'status' | 'purpose'> }>()
</script>

<template>
  <StatusBadge :tone="statusTone[listing.status]">
    {{
      listing.status === 'closed'
        ? $t(`realestate.closed.${listing.purpose}`)
        : $t(`realestate.status.${listing.status}`)
    }}
  </StatusBadge>
</template>
