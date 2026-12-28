<script setup lang="ts">
import { Activity, CalendarCheck, Droplet, HeartPulse } from 'lucide-vue-next'
import { formatDate } from '@/lib/format'
import type { PatientSummary } from '../patients'

/** Son ölçümler; henüz ölçüm yoksa çizgi görünür. */
const props = defineProps<{ patient: PatientSummary }>()
const { t } = useI18n()

const cards = computed(() => {
  const vitals = props.patient.visits.find((visit) => visit.vitals)?.vitals
  return [
    {
      key: 'pressure',
      icon: Activity,
      value: vitals ? `${vitals.systolic}/${vitals.diastolic}` : '—',
    },
    {
      key: 'pulse',
      icon: HeartPulse,
      value: vitals ? t('health.vital.perMinute', { count: vitals.pulse }) : '—',
    },
    {
      key: 'glucose',
      icon: Droplet,
      value: vitals ? `${vitals.glucose} mg/dL` : '—',
    },
    {
      key: 'lastVisit',
      icon: CalendarCheck,
      value: formatDate(props.patient.last?.day),
    },
  ]
})
</script>

<template>
  <div class="grid grid-cols-2 gap-4 xl:grid-cols-4">
    <StatCard
      v-for="card in cards"
      :key="card.key"
      :label="$t(`health.vital.${card.key}`)"
      :value="card.value"
      :icon="card.icon"
    />
  </div>
</template>
