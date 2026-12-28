<script setup lang="ts">
import type { LabSummary } from '../labs'

/** Sonucun genel durumu: bekliyor, normal, sınır dışı ya da kritik. */
defineProps<{ lab: LabSummary }>()
</script>

<template>
  <span v-if="lab.state === 'pending'" class="text-muted-foreground text-xs">
    {{ $t('health.lab.waitingResult') }}
  </span>
  <StatusBadge v-else-if="lab.critical" tone="danger">
    {{ $t('health.lab.critical') }}
  </StatusBadge>
  <StatusBadge v-else-if="lab.abnormal.length" tone="warning">
    {{ $t('health.lab.abnormal', { count: lab.abnormal.length }) }}
  </StatusBadge>
  <StatusBadge v-else tone="success">{{ $t('health.lab.allNormal') }}</StatusBadge>
</template>
