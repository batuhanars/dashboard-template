<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next'

/** Reçeteden hastanın dosyasına dönüş. */
defineProps<{ patientId: string }>()
</script>

<template>
  <RouterLink
    :to="{ name: 'health-patient', params: { id: patientId } }"
    class="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
  >
    <ArrowLeft class="size-4" aria-hidden="true" />
    {{ $t('health.prescription.back') }}
  </RouterLink>
</template>
