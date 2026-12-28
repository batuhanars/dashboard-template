<script setup lang="ts">
import { UserX } from 'lucide-vue-next'
import { formatDate } from '@/lib/format'
import CheckInSheet from './components/CheckInSheet.vue'
import LabHistory from './components/LabHistory.vue'
import LabRows from './components/LabRows.vue'
import PatientDrugs from './components/PatientDrugs.vue'
import PatientHeader from './components/PatientHeader.vue'
import PatientInfo from './components/PatientInfo.vue'
import PatientSheet from './components/PatientSheet.vue'
import PatientVisits from './components/PatientVisits.vue'
import VitalCards from './components/VitalCards.vue'
import VitalsChart from './components/VitalsChart.vue'
import { usePatientFile } from './components/usePatientFile'

const LAB_COUNT = 5

const { t } = useI18n()
const { patient, latestLab, allergyText, editing, checkingIn, save, orderLab } = usePatientFile()
const latestDesc = computed(() =>
  latestLab.value
    ? `${t(`health.panel.${latestLab.value.panel}`)} · ${formatDate(latestLab.value.resultAt)}`
    : '',
)
</script>

<template>
  <div v-if="patient" :key="patient.id" class="space-y-5">
    <PatientHeader
      :patient="patient"
      @edit="editing = true"
      @check-in="checkingIn = true"
      @order-lab="orderLab"
    />
    <AlertBanner
      v-if="allergyText"
      tone="danger"
      :title="$t('health.patient.allergyTitle', { list: allergyText })"
      :description="$t('health.patient.allergyDesc')"
    />
    <VitalCards :patient="patient" />
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div class="min-w-0 space-y-5">
        <VitalsChart :visits="patient.visits" />
        <PanelCard
          v-if="latestLab"
          :title="$t('health.patient.latestLab')"
          :subtitle="latestDesc"
          flush
        >
          <template #actions>
            <RouterLink
              :to="{ name: 'health-lab', params: { id: latestLab.id } }"
              class="text-primary text-xs font-medium hover:underline"
            >
              {{ $t('health.patient.openLab') }}
            </RouterLink>
          </template>
          <LabRows class="border-t" :rows="latestLab.rows" :previous-at="latestLab.previousAt" />
        </PanelCard>
        <PatientVisits :visits="patient.visits" />
      </div>
      <div class="space-y-5">
        <PatientInfo :patient="patient" />
        <PatientDrugs :drugs="patient.drugs" :allergies="patient.allergies" />
        <LabHistory
          :title="$t('health.nav.labs')"
          :labs="patient.labs.slice(0, LAB_COUNT)"
          :empty-text="$t('health.patient.noLabs')"
        >
          <template v-if="patient.labs.length > LAB_COUNT" #actions>
            <RouterLink
              :to="{ name: 'health-labs', query: { q: patient.name } }"
              class="text-primary text-xs font-medium hover:underline"
            >
              {{ $t('health.patient.allLabs') }}
            </RouterLink>
          </template>
        </LabHistory>
      </div>
    </div>
    <PatientSheet v-model:open="editing" :initial="patient" @save="save" />
    <CheckInSheet v-model:open="checkingIn" :patient-id="patient.id" />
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
