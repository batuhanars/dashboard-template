<script setup lang="ts">
import { CircleCheck, FlaskConicalOff } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { formatDateTime } from '@/lib/format'
import LabHistory from './components/LabHistory.vue'
import LabResultForm from './components/LabResultForm.vue'
import LabRows from './components/LabRows.vue'
import PatientCard from './components/PatientCard.vue'
import { useHealthLabels } from './components/useHealthLabels'
import { labStateTone } from './labs'
import { useHealthStore } from './store'

const HISTORY_COUNT = 6

const { t } = useI18n()
const route = useRoute()
const store = useHealthStore()
const { doctorName, patientName } = useHealthLabels()

const lab = computed(() => store.labSummaries.find(({ id }) => id === route.params.id))
const patient = computed(() => (lab.value ? store.findPatient(lab.value.patientId) : undefined))
const others = computed(() =>
  (patient.value?.labs ?? []).filter(({ id }) => id !== lab.value?.id).slice(0, HISTORY_COUNT),
)

function save(values: Record<string, number>) {
  if (!lab.value) return
  store.saveResults(lab.value.id, values)
  toast.success(t('health.toast.resultSaved', { name: patientName(lab.value.patientId) }))
}
function review() {
  if (!lab.value) return
  const { id } = lab.value
  store.markSeen(id, true)
  toast.success(t('health.toast.reviewed'), {
    action: { label: t('common.undo'), onClick: () => store.markSeen(id, false) },
  })
}
</script>

<template>
  <div v-if="lab && patient" class="space-y-5">
    <header>
      <BackLink to="health-labs">{{ $t('health.lab.back') }}</BackLink>
      <div class="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div class="flex flex-wrap items-center gap-2.5">
            <h1 class="text-xl font-bold tracking-tight">{{ $t(`health.panel.${lab.panel}`) }}</h1>
            <StatusBadge :tone="labStateTone[lab.state]">
              {{ $t(`health.labState.${lab.state}`) }}
            </StatusBadge>
          </div>
          <p class="text-muted-foreground mt-0.5 text-sm tabular-nums">
            {{ lab.no }} · {{ doctorName(lab.doctorId) }} · {{ formatDateTime(lab.orderedAt) }}
          </p>
        </div>
        <Button v-if="lab.state === 'toReview'" @click="review">
          <CircleCheck />{{ $t('health.lab.markSeen') }}
        </Button>
      </div>
    </header>
    <AlertBanner
      v-if="lab.critical && lab.state === 'toReview'"
      tone="danger"
      :title="$t('health.lab.criticalTitle')"
      :description="$t('health.lab.criticalDesc', { phone: patient.phone })"
    />
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <PanelCard
        v-if="lab.state === 'pending'"
        :title="$t('health.lab.enterResult')"
        :subtitle="$t('health.lab.enterResultDesc')"
      >
        <LabResultForm :key="lab.id" :tests="store.labTests[lab.panel]" @save="save" />
      </PanelCard>
      <PanelCard
        v-else
        :title="$t('health.lab.values')"
        :subtitle="$t(lab.previousAt ? 'health.lab.valuesDescPrevious' : 'health.lab.valuesDesc')"
        flush
      >
        <LabRows class="border-t" :rows="lab.rows" :previous-at="lab.previousAt" />
      </PanelCard>
      <div class="space-y-5">
        <PatientCard :patient="patient" />
        <LabHistory
          :title="$t('health.lab.others')"
          :labs="others"
          :empty-text="$t('health.lab.noOthers')"
        />
      </div>
    </div>
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="FlaskConicalOff"
      :title="$t('health.lab.notFound')"
      :description="$t('health.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'health-labs' }">{{ $t('health.lab.back') }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
