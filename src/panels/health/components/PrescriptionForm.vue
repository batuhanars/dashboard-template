<script setup lang="ts">
import type { PatientSummary } from '../patients'
import type { PrescriptionDraft } from '../prescriptions'
import { useHealthStore } from '../store'
import DrugFields from './DrugFields.vue'
import { useHealthLabels } from './useHealthLabels'
import { usePrescriptionForm } from './usePrescriptionForm'

const props = defineProps<{ patient: PatientSummary }>()
const emit = defineEmits<{ save: [draft: PrescriptionDraft]; cancel: [] }>()

const { doctors: allDoctors } = useHealthStore()
const { doctorName } = useHealthLabels()
const { rows, doctorId, note, submitted, createRow, conflictsOf, isRepeated, currentUse, submit } =
  usePrescriptionForm(props.patient, (draft) => emit('save', draft))

const doctors = computed(() => allDoctors.map(({ id }) => ({ value: id, label: doctorName(id) })))
</script>

<template>
  <form novalidate @submit.prevent="submit">
    <PanelCard content-class="space-y-6">
      <ChoiceSelect
        id="prescription-doctor"
        v-model="doctorId"
        class="sm:max-w-xs"
        :label="$t('health.field.doctor')"
        :items="doctors"
      />
      <RepeatableRows
        v-slot="{ item, update }"
        v-model="rows"
        :create="createRow"
        :add-label="$t('health.prescription.addDrug')"
      >
        <DrugFields
          :row="item"
          :conflicts="conflictsOf(item)"
          :current="currentUse(item)"
          :repeated="isRepeated(item)"
          :submitted="submitted"
          @update="update"
        />
      </RepeatableRows>
      <div class="space-y-1.5">
        <Label for="prescription-note">{{ $t('health.prescription.note') }}</Label>
        <TextArea
          id="prescription-note"
          v-model="note"
          rows="3"
          :placeholder="$t('health.prescription.notePlaceholder')"
        />
      </div>
      <div class="flex justify-end gap-2 border-t pt-5">
        <Button type="button" variant="outline" @click="emit('cancel')">
          {{ $t('common.cancel') }}
        </Button>
        <Button type="submit">{{ $t('health.prescription.save') }}</Button>
      </div>
    </PanelCard>
  </form>
</template>
