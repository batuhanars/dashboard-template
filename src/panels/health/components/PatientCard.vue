<script setup lang="ts">
import type { PatientSummary } from '../patients'
import PatientTags from './PatientTags.vue'

/** Hastanın kısa kimliği: tahlil ve reçete sayfalarının yan sütunu. */
defineProps<{ patient: PatientSummary }>()
</script>

<template>
  <PanelCard content-class="space-y-4">
    <div class="flex items-center gap-3">
      <PersonAvatar :name="patient.name" />
      <div class="min-w-0">
        <RouterLink
          :to="{ name: 'health-patient', params: { id: patient.id } }"
          class="block truncate text-sm font-semibold hover:underline"
        >
          {{ patient.name }}
        </RouterLink>
        <p class="text-muted-foreground text-xs">
          {{ $t('health.years', { count: patient.age }) }} · {{ $t(`health.sex.${patient.sex}`) }} ·
          {{ patient.bloodType }}
        </p>
      </div>
    </div>
    <PatientTags :patient="patient" />
  </PanelCard>
</template>
