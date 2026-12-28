<script setup lang="ts">
import { TriangleAlert } from 'lucide-vue-next'
import { formatDate } from '@/lib/format'
import type { Allergy } from '../patients'
import { TIMINGS, type ActiveDrug } from '../prescriptions'
import { useHealthStore } from '../store'
import type { DrugRow } from './usePrescriptionForm'

const props = defineProps<{
  row: DrugRow
  conflicts: readonly Allergy[]
  current?: ActiveDrug
  repeated: boolean
  submitted: boolean
}>()
const emit = defineEmits<{ update: [changes: Partial<DrugRow>] }>()

const MAX_TIMES = 4
const MAX_DOSE = 4
const MAX_DAYS = 180

const { t } = useI18n()
const store = useHealthStore()

const drugs = computed(() =>
  store.drugs.map(({ id, name, category }) => ({
    value: id,
    label: name,
    hint: t(`health.drugCategory.${category}`),
  })),
)
const timings = computed(() =>
  TIMINGS.map((value) => ({ value, label: t(`health.timing.${value}`) })),
)
const unit = computed(() => {
  const drug = props.row.drugId ? store.findDrug(props.row.drugId) : undefined
  return drug ? t(`health.unit.${drug.unit}`) : ''
})
const drugError = computed(() => {
  if (props.repeated) return t('health.prescription.repeated')
  return props.submitted && !props.row.drugId ? t('validation.required') : ''
})
const daysMissing = computed(() => props.submitted && !props.row.days)
const conflictText = computed(() =>
  props.conflicts.map((id) => t(`health.allergy.${id}`)).join(', '),
)
</script>

<template>
  <div
    class="space-y-3 rounded-lg border p-4"
    :class="conflicts.length > 0 && 'border-destructive/50 bg-destructive/5'"
  >
    <div class="space-y-1.5">
      <Label :for="`drug-${row.id}`">{{ $t('health.field.drug') }}</Label>
      <SearchSelect
        :id="`drug-${row.id}`"
        :model-value="row.drugId"
        :items="drugs"
        :invalid="!!drugError"
        :placeholder="$t('health.prescription.pickDrug')"
        @update:model-value="emit('update', { drugId: $event })"
      />
      <p v-if="drugError" class="text-destructive text-xs">{{ drugError }}</p>
      <p
        v-if="conflictText"
        role="alert"
        class="text-destructive flex items-start gap-1.5 text-sm font-medium"
      >
        <TriangleAlert class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {{ $t('health.prescription.conflict', { list: conflictText }) }}
      </p>
      <p v-else-if="current" class="text-warning text-xs font-medium">
        {{ $t('health.prescription.inUse', { date: formatDate(current.until) }) }}
      </p>
    </div>
    <div class="grid items-start gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div class="space-y-1.5">
        <Label :for="`times-${row.id}`">{{ $t('health.prescription.times') }}</Label>
        <NumberStepper
          :id="`times-${row.id}`"
          :model-value="row.timesPerDay"
          :min="1"
          :max="MAX_TIMES"
          @update:model-value="emit('update', { timesPerDay: $event ?? 1 })"
        />
      </div>
      <div class="space-y-1.5">
        <Label :for="`dose-${row.id}`">
          {{ $t('health.prescription.dose') }}
          <span v-if="unit" class="text-muted-foreground font-normal">({{ unit }})</span>
        </Label>
        <NumberStepper
          :id="`dose-${row.id}`"
          :model-value="row.dose"
          :min="1"
          :max="MAX_DOSE"
          @update:model-value="emit('update', { dose: $event ?? 1 })"
        />
      </div>
      <div class="space-y-1.5">
        <Label :for="`days-${row.id}`">{{ $t('health.prescription.days') }}</Label>
        <NumberStepper
          :id="`days-${row.id}`"
          :model-value="row.days"
          :min="1"
          :max="MAX_DAYS"
          :invalid="daysMissing"
          @update:model-value="emit('update', { days: $event })"
        />
        <p v-if="daysMissing" class="text-destructive text-xs">{{ $t('validation.required') }}</p>
      </div>
      <ChoiceSelect
        :id="`timing-${row.id}`"
        :model-value="row.timing"
        :label="$t('health.prescription.timing')"
        :items="timings"
        @update:model-value="emit('update', { timing: $event })"
      />
    </div>
  </div>
</template>
