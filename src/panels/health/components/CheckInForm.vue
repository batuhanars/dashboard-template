<script setup lang="ts">
import { BRANCHES, COMPLAINTS, type Complaint } from '../clinic'
import { ADULT_AGE } from '../patients'
import { useHealthStore } from '../store'
import type { VisitDraft } from '../visits'
import { useHealthLabels } from './useHealthLabels'

const props = defineProps<{ patientId: string | null }>()
const emit = defineEmits<{ save: [draft: VisitDraft]; cancel: [] }>()

const { t } = useI18n()
const store = useHealthStore()
const { doctorName } = useHealthLabels()

const patientId = ref(props.patientId)
const patient = computed(() => (patientId.value ? store.findPatient(patientId.value) : undefined))

/** Çocuk çocuk doktoruna, yetişkin son gördüğü doktora yönlendirilir. */
function suggestDoctor(): string {
  const branch = (patient.value?.age ?? ADULT_AGE) < ADULT_AGE ? 'pediatrics' : BRANCHES[0]
  const usual = patient.value?.last?.doctorId
  return usual ?? store.doctors.find((doctor) => doctor.branch === branch)?.id ?? ''
}
const doctorId = ref(suggestDoctor())
const branch = computed(() => store.findDoctor(doctorId.value)?.branch ?? BRANCHES[0])
const complaint = ref<Complaint>(COMPLAINTS[branch.value][0])
const priority = ref(false)
const submitted = ref(false)

watch(patientId, () => (doctorId.value = suggestDoctor()))
watch(branch, (value) => (complaint.value = COMPLAINTS[value][0]))

const patients = computed(() =>
  store.patientSummaries
    .map(({ id, name, phone }) => ({ value: id, label: name, hint: phone }))
    .sort((a, b) => a.label.localeCompare(b.label, 'tr')),
)
const doctors = computed(() =>
  store.doctors.map((doctor) => ({
    value: doctor.id,
    label: `${doctorName(doctor.id)} · ${t(`health.branch.${doctor.branch}`)}`,
  })),
)
const complaints = computed(() =>
  COMPLAINTS[branch.value].map((value) => ({ value, label: t(`health.complaint.${value}`) })),
)
const error = computed(() => {
  if (patient.value?.open) return t('health.checkIn.alreadyHere')
  return submitted.value && !patient.value ? t('validation.required') : ''
})

function submit() {
  submitted.value = true
  if (error.value || !patientId.value) return
  emit('save', {
    patientId: patientId.value,
    doctorId: doctorId.value,
    complaint: complaint.value,
    priority: priority.value,
  })
}
</script>

<template>
  <form class="min-h-0 flex-1 overflow-y-auto" novalidate @submit.prevent="submit">
    <div class="space-y-4 px-4 pb-2">
      <div class="space-y-1.5">
        <Label for="checkin-patient">{{ $t('health.field.patient') }}</Label>
        <SearchSelect
          id="checkin-patient"
          v-model="patientId"
          :items="patients"
          :invalid="!!error"
          :placeholder="$t('health.checkIn.pickPatient')"
        />
        <p v-if="error" class="text-destructive text-xs">{{ error }}</p>
      </div>
      <ChoiceSelect
        id="checkin-doctor"
        v-model="doctorId"
        :label="$t('health.field.doctor')"
        :items="doctors"
      />
      <ChoiceSelect
        id="checkin-complaint"
        v-model="complaint"
        :label="$t('health.field.complaint')"
        :items="complaints"
      />
      <div class="flex items-start justify-between gap-4 rounded-lg border p-3">
        <Label for="checkin-priority" class="block">
          {{ $t('health.checkIn.priority') }}
          <span class="text-muted-foreground mt-1 block text-xs font-normal">
            {{ $t('health.checkIn.priorityDesc') }}
          </span>
        </Label>
        <Switch id="checkin-priority" v-model="priority" />
      </div>
    </div>
    <div class="flex justify-end gap-2 p-4">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('health.checkIn.submit') }}</Button>
    </div>
  </form>
</template>
