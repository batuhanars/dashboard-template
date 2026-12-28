<script setup lang="ts">
import type { Patient } from '../patients'

/** Alerjiler ve kronik hastalıklar. */
defineProps<{ patient: Pick<Patient, 'allergies' | 'conditions'> }>()
</script>

<template>
  <dl class="space-y-3 text-sm">
    <div>
      <dt class="text-muted-foreground mb-1.5 text-xs">{{ $t('health.patient.allergies') }}</dt>
      <dd class="flex flex-wrap gap-1.5">
        <StatusBadge v-for="id in patient.allergies" :key="id" tone="danger">
          {{ $t(`health.allergy.${id}`) }}
        </StatusBadge>
        <span v-if="!patient.allergies.length">{{ $t('health.patient.noAllergy') }}</span>
      </dd>
    </div>
    <div>
      <dt class="text-muted-foreground mb-1.5 text-xs">{{ $t('health.patient.conditions') }}</dt>
      <dd class="flex flex-wrap gap-1.5">
        <StatusBadge v-for="id in patient.conditions" :key="id" tone="info">
          {{ $t(`health.condition.${id}`) }}
        </StatusBadge>
        <span v-if="!patient.conditions.length">{{ $t('health.patient.noCondition') }}</span>
      </dd>
    </div>
  </dl>
</template>
