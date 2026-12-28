<script setup lang="ts">
import { UserX } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import PatientBackLink from './components/PatientBackLink.vue'
import PatientCard from './components/PatientCard.vue'
import PatientDrugs from './components/PatientDrugs.vue'
import PrescriptionForm from './components/PrescriptionForm.vue'
import type { PrescriptionDraft } from './prescriptions'
import { useHealthStore } from './store'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const store = useHealthStore()

const patient = computed(() => store.findPatient(String(route.params.id)))
const patientRoute = computed(() => ({
  name: 'health-patient',
  params: { id: String(route.params.id) },
}))

function save(draft: PrescriptionDraft) {
  const no = store.prescribe(draft)
  toast.success(t('health.toast.prescribed', { no }))
  // Kaydedilen formun adresi geçmişte kalmaz: geri tuşu hasta dosyasına döner
  router.replace({ name: 'health-prescription', params: { no } })
}
</script>

<template>
  <div v-if="patient" class="space-y-5">
    <header>
      <PatientBackLink :patient-id="patient.id" />
      <h1 class="mt-3 text-xl font-bold tracking-tight">{{ $t('health.prescription.new') }}</h1>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('health.prescription.formDesc') }}</p>
    </header>
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <PrescriptionForm
        :key="patient.id"
        :patient="patient"
        @save="save"
        @cancel="router.push(patientRoute)"
      />
      <div class="space-y-5 max-lg:order-first">
        <PatientCard :patient="patient" />
        <PatientDrugs :drugs="patient.drugs" :allergies="patient.allergies" />
      </div>
    </div>
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="UserX"
      :title="$t('health.patient.notFound')"
      :description="$t('health.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'health-patients' }">{{ $t('health.patient.back') }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
