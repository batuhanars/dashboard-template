<script setup lang="ts">
import { Cake, Droplets, Mail, Phone } from 'lucide-vue-next'
import { formatDate } from '@/lib/format'
import type { PatientSummary } from '../patients'
import PatientTags from './PatientTags.vue'

const props = defineProps<{ patient: PatientSummary }>()
const { t } = useI18n()

const details = computed(() => {
  const { phone, email, birthDate, bloodType } = props.patient
  return [
    { key: 'phone', icon: Phone, text: phone, href: `tel:${phone.replace(/[^\d+]/g, '')}` },
    { key: 'email', icon: Mail, text: email, href: `mailto:${email}` },
    { key: 'birthDate', icon: Cake, text: formatDate(birthDate) },
    { key: 'bloodType', icon: Droplets, text: bloodType },
  ]
    .filter(({ text }) => text)
    .map((item) => ({ ...item, label: t(`health.patient.${item.key}`) }))
})
</script>

<template>
  <PanelCard :title="$t('health.patient.info')" content-class="space-y-5">
    <PatientTags :patient="patient" />
    <DetailList class="border-t pt-5" :items="details" />
  </PanelCard>
</template>
