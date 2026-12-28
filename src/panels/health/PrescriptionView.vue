<script setup lang="ts">
import { FileX, Printer } from 'lucide-vue-next'
import PatientBackLink from './components/PatientBackLink.vue'
import PatientCard from './components/PatientCard.vue'
import PrescriptionPaper from './components/PrescriptionPaper.vue'
import { useHealthStore } from './store'

const route = useRoute()
const store = useHealthStore()

const prescription = computed(() => store.findPrescription(String(route.params.no)))
const patient = computed(() =>
  prescription.value ? store.findPatient(prescription.value.patientId) : undefined,
)
const print = () => window.print()
</script>

<template>
  <div v-if="prescription && patient" class="space-y-5">
    <header class="print:hidden">
      <PatientBackLink :patient-id="patient.id" />
      <div class="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 class="text-xl font-bold tracking-tight tabular-nums">{{ prescription.no }}</h1>
        <Button @click="print"><Printer />{{ $t('health.prescription.print') }}</Button>
      </div>
    </header>
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] print:block">
      <PrescriptionPaper :prescription="prescription" :patient="patient" />
      <PatientCard class="print:hidden" :patient="patient" />
    </div>
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="FileX"
      :title="$t('health.prescription.notFound')"
      :description="$t('health.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'health-patients' }">{{ $t('health.patient.back') }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
