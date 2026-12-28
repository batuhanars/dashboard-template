<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import { formatDateShort } from '@/lib/format'
import { isPhone } from '@/lib/phone'
import { parseBirthDate } from '../birth-date'
import {
  ALLERGIES,
  BLOOD_TYPES,
  CONDITIONS,
  SEXES,
  type Patient,
  type PatientDraft,
} from '../patients'
import { useHealthStore } from '../store'

const props = defineProps<{ initial: Patient | null }>()
const emit = defineEmits<{ save: [draft: PatientDraft]; cancel: [] }>()

const { t } = useI18n()
const store = useHealthStore()

const sex = ref(props.initial?.sex ?? SEXES[0])
const bloodType = ref(props.initial?.bloodType ?? BLOOD_TYPES[0])
const allergies = ref(props.initial?.allergies ?? [])
const conditions = ref(props.initial?.conditions ?? [])

const sexes = computed(() => SEXES.map((value) => ({ value, label: t(`health.sex.${value}`) })))
const bloodTypes = BLOOD_TYPES.map((value) => ({ value, label: value }))
const allergyItems = computed(() =>
  ALLERGIES.map((value) => ({ value, label: t(`health.allergy.${value}`) })),
)
const conditionItems = computed(() =>
  CONDITIONS.map((value) => ({ value, label: t(`health.condition.${value}`) })),
)
const toggled = <T,>(list: readonly T[], value: T): T[] =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value]

const schema = computed(() => {
  const required = z.string().trim().min(1, t('validation.required'))
  return toTypedSchema(
    z.object({
      name: required,
      // Boş kutuda yalnızca "zorunlu" uyarısı görünür
      phone: required.refine((value) => !value || isPhone(value), t('health.patient.invalidPhone')),
      email: z.union([z.literal(''), z.string().trim().email(t('validation.email'))]),
      birthDate: required.refine(
        (value) => !value || parseBirthDate(value, store.today) !== null,
        t('health.patient.invalidBirthDate'),
      ),
    }),
  )
})
const { handleSubmit } = useForm({
  validationSchema: schema,
  initialValues: {
    name: props.initial?.name ?? '',
    phone: props.initial?.phone ?? '',
    email: props.initial?.email ?? '',
    birthDate: props.initial ? formatDateShort(props.initial.birthDate) : '',
  },
})
const onSubmit = handleSubmit((values) => {
  const birthDate = parseBirthDate(values.birthDate, store.today)
  if (!birthDate) return
  emit('save', {
    ...values,
    birthDate,
    sex: sex.value,
    bloodType: bloodType.value,
    allergies: allergies.value,
    conditions: conditions.value,
  })
})
</script>

<template>
  <form class="min-h-0 flex-1 overflow-y-auto" novalidate @submit="onSubmit">
    <div class="space-y-4 px-4 pb-2">
      <FormField name="name" :label="$t('health.patient.name')" />
      <FormField
        name="phone"
        type="tel"
        placeholder="05xx xxx xx xx"
        :label="$t('health.patient.phone')"
      />
      <FormField name="email" type="email" :label="$t('health.patient.emailOptional')" />
      <div class="grid items-start gap-4 sm:grid-cols-2">
        <FormField
          name="birthDate"
          inputmode="numeric"
          :placeholder="$t('health.patient.birthDateFormat')"
          :label="$t('health.patient.birthDate')"
        />
        <ChoiceSelect
          id="patient-blood"
          v-model="bloodType"
          :label="$t('health.patient.bloodType')"
          :items="bloodTypes"
        />
      </div>
      <div class="space-y-1.5">
        <p class="text-sm font-medium">{{ $t('health.patient.sex') }}</p>
        <SegmentedControl v-model="sex" :items="sexes" :label="$t('health.patient.sex')" />
      </div>
      <div class="space-y-2">
        <p class="text-sm font-medium">{{ $t('health.patient.allergies') }}</p>
        <ChipToggle
          :items="allergyItems"
          :selected="allergies"
          :label="$t('health.patient.allergies')"
          @toggle="allergies = toggled(allergies, $event)"
        />
        <p class="text-muted-foreground text-xs">{{ $t('health.patient.allergiesDesc') }}</p>
      </div>
      <div class="space-y-2">
        <p class="text-sm font-medium">{{ $t('health.patient.conditions') }}</p>
        <ChipToggle
          :items="conditionItems"
          :selected="conditions"
          :label="$t('health.patient.conditions')"
          @toggle="conditions = toggled(conditions, $event)"
        />
      </div>
    </div>
    <div class="flex justify-end gap-2 p-4">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('common.save') }}</Button>
    </div>
  </form>
</template>
