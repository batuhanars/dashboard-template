<script setup lang="ts">
import { FileCheck2, FlaskConical, LogOut, TriangleAlert } from 'lucide-vue-next'
import { chartColorClass } from '@/lib/chart-colors'
import { branchColor } from '../clinic'
import { useHealthStore } from '../store'
import { FLOW_STAGES, minutesBetween, stageDotClass, type FlowStage, type Visit } from '../visits'
import StageTimer from './StageTimer.vue'
import { useHealthLabels } from './useHealthLabels'

const props = defineProps<{ visit: Visit; stage: FlowStage; isFirst: boolean; isLast: boolean }>()
const emit = defineEmits<{
  leave: []
  shift: [direction: 'up' | 'down']
  send: [stage: FlowStage]
}>()

/** Karttaki düğmenin götürdüğü aşama; tahlilden sonra doktor sonucu değerlendirir. */
const NEXT: Record<FlowStage, FlowStage | null> = {
  waiting: 'exam',
  exam: 'done',
  lab: 'exam',
  done: null,
}

const { t } = useI18n()
const store = useHealthStore()
const { doctorName } = useHealthLabels()

const patient = computed(() => store.findPatient(props.visit.patientId))
const doctor = computed(() => store.findDoctor(props.visit.doctorId))
const next = computed(() => NEXT[props.stage])
/** Bu muayenede en son istenen tahlil, sonucu çıktıysa */
const result = computed(() => {
  const latest = patient.value?.labs.find(({ visitId }) => visitId === props.visit.id)
  return latest?.resultAt ? latest : undefined
})
const allergies = computed(() =>
  (patient.value?.allergies ?? []).map((id) => t(`health.allergy.${id}`)).join(', '),
)
const targets = computed(() =>
  FLOW_STAGES.filter((stage) => stage !== props.stage).map((stage) => ({
    id: stage,
    label: t(`health.stage.${stage}`),
    dotClass: stageDotClass[stage],
  })),
)
</script>

<template>
  <article v-if="patient" class="bg-card rounded-lg border p-3 shadow-xs">
    <div class="flex items-start gap-2">
      <div class="min-w-0 flex-1">
        <RouterLink
          :to="{ name: 'health-patient', params: { id: patient.id } }"
          draggable="false"
          class="focus-visible:ring-ring/50 rounded-sm text-sm font-semibold wrap-anywhere outline-none hover:underline focus-visible:ring-3"
        >
          {{ patient.name }}
        </RouterLink>
        <p class="text-muted-foreground text-xs tabular-nums">
          #{{ visit.no }} · {{ $t('health.years', { count: patient.age }) }}
        </p>
      </div>
      <StageTimer v-if="next" :visit="visit" />
      <KanbanCardMenu
        :title="patient.name"
        :targets="targets"
        :is-first="isFirst"
        :is-last="isLast"
        @shift="emit('shift', $event)"
        @send="emit('send', $event)"
      >
        <DropdownMenuItem v-if="stage === 'waiting'" @select="emit('leave')">
          <LogOut class="text-destructive" />{{ $t('health.flow.leave') }}
        </DropdownMenuItem>
      </KanbanCardMenu>
    </div>

    <div class="mt-2.5 space-y-1 border-t pt-2.5 text-sm">
      <p class="font-medium">{{ $t(`health.complaint.${visit.complaint}`) }}</p>
      <p v-if="doctor" class="text-muted-foreground flex items-center gap-1.5 text-xs">
        <span
          class="size-2 shrink-0 rounded-full"
          :class="chartColorClass[branchColor[doctor.branch]].dot"
        />
        <span class="truncate">
          {{ doctorName(doctor.id) }} · {{ $t('health.room', { no: doctor.room }) }}
        </span>
      </p>
      <p v-if="allergies" class="text-destructive flex items-center gap-1.5 text-xs font-medium">
        <TriangleAlert class="size-3.5 shrink-0" aria-hidden="true" />
        {{ $t('health.flow.allergy', { list: allergies }) }}
      </p>
      <StatusBadge v-if="visit.priority && stage === 'waiting'" tone="danger">
        {{ $t('health.flow.priority') }}
      </StatusBadge>
      <RouterLink
        v-if="result && stage !== 'done'"
        :to="{ name: 'health-lab', params: { id: result.id } }"
        draggable="false"
        class="text-info inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
      >
        <FileCheck2 class="size-3.5" aria-hidden="true" />{{ $t('health.flow.resultReady') }}
      </RouterLink>
    </div>

    <div v-if="next" class="mt-3 flex gap-2">
      <Button
        size="sm"
        class="min-w-0 flex-1"
        :variant="stage === 'exam' || result ? 'default' : 'outline'"
        @click="emit('send', next)"
      >
        {{ $t(`health.advance.${stage}`) }}
      </Button>
      <Button
        v-if="stage === 'exam'"
        size="icon-sm"
        variant="outline"
        :aria-label="$t('health.flow.toLab')"
        :data-tip="$t('health.flow.toLab')"
        @click="emit('send', 'lab')"
      >
        <FlaskConical />
      </Button>
    </div>
    <p
      v-else-if="visit.calledAt && visit.doneAt"
      class="text-muted-foreground mt-2.5 border-t pt-2 text-xs tabular-nums"
    >
      {{
        $t('health.flow.waited', {
          wait: minutesBetween(visit.arrivedAt, visit.calledAt),
          total: minutesBetween(visit.arrivedAt, visit.doneAt),
        })
      }}
    </p>
  </article>
</template>
