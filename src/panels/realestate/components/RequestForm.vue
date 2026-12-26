<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useField, useForm } from 'vee-validate'
import { z } from 'zod'
import { decimalText, parseDecimal } from '@/lib/decimal'
import { isPhone } from '@/lib/phone'
import { KINDS, PURPOSES, isHome, type Kind, type Purpose } from '../listings'
import type { RequestDraft } from '../requests'
import ChipToggle from './ChipToggle.vue'
import ChoiceSelect from './ChoiceSelect.vue'
import { useChoices } from './useChoices'

const MAX_ROOMS = 6

const props = defineProps<{ initial: RequestDraft | null }>()
const emit = defineEmits<{ save: [draft: RequestDraft]; cancel: [] }>()

const { t } = useI18n()
const { purposes, kinds, districts: districtItems } = useChoices()

const schema = computed(() => {
  const required = z.string().trim().min(1, t('validation.required'))
  const isAmount = (text: string) => (parseDecimal(text) ?? 0) > 0
  return toTypedSchema(
    z.object({
      name: required,
      phone: required.refine(isPhone, t('realestate.form.invalidPhone')),
      purpose: z.enum(PURPOSES),
      kind: z.enum(KINDS),
      maxPrice: required.refine(isAmount, t('realestate.form.invalidAmount')),
      minArea: z
        .string()
        .trim()
        .refine((text) => !text || isAmount(text), t('realestate.form.invalidAmount')),
      minRooms: z.string(),
      note: z.string().trim(),
    }),
  )
})
const { handleSubmit } = useForm({
  validationSchema: schema,
  initialValues: {
    name: props.initial?.name ?? '',
    phone: props.initial?.phone ?? '',
    purpose: props.initial?.purpose ?? PURPOSES[0],
    kind: props.initial?.kind ?? KINDS[0],
    maxPrice: props.initial ? decimalText(props.initial.maxPrice) : '',
    minArea: props.initial?.minArea ? decimalText(props.initial.minArea) : '',
    minRooms: String(props.initial?.minRooms || 1),
    note: props.initial?.note ?? '',
  },
})
const { value: purpose } = useField<Purpose>('purpose')
const { value: kind } = useField<Kind>('kind')
const { value: minRooms } = useField<string>('minRooms')
const { value: note } = useField<string>('note')
const districts = ref<string[]>([...(props.initial?.districts ?? [])])

const roomItems = Array.from({ length: MAX_ROOMS }, (_, i) => ({
  value: String(i + 1),
  label: `${i + 1}+1`,
}))
function toggleDistrict(name: string) {
  districts.value = districts.value.includes(name)
    ? districts.value.filter((item) => item !== name)
    : [...districts.value, name]
}
const submit = handleSubmit((values) =>
  emit('save', {
    ...values,
    maxPrice: parseDecimal(values.maxPrice) ?? 0,
    minArea: parseDecimal(values.minArea) ?? 0,
    minRooms: isHome(values.kind) ? Number(values.minRooms) : 0,
    districts: districts.value,
  }),
)
</script>

<template>
  <form class="flex min-h-0 flex-1 flex-col" novalidate @submit="submit">
    <div class="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-4">
      <FormField name="name" :label="$t('realestate.request.name')" />
      <FormField
        name="phone"
        type="tel"
        placeholder="05xx xxx xx xx"
        :label="$t('realestate.phone')"
      />
      <div class="grid grid-cols-2 items-start gap-3">
        <ChoiceSelect
          id="request-purpose"
          v-model="purpose"
          :label="$t('realestate.form.purpose')"
          :items="purposes"
        />
        <ChoiceSelect
          id="request-kind"
          v-model="kind"
          :label="$t('realestate.form.kind')"
          :items="kinds"
        />
        <FormField
          name="maxPrice"
          inputmode="decimal"
          :label="$t(`realestate.request.maxPrice.${purpose}`)"
        />
        <FormField name="minArea" inputmode="decimal" :label="$t('realestate.request.areaLabel')" />
        <ChoiceSelect
          v-if="isHome(kind)"
          id="request-rooms"
          v-model="minRooms"
          :label="$t('realestate.request.roomsLabel')"
          :items="roomItems"
        />
      </div>
      <div class="space-y-1.5">
        <p class="text-sm leading-none font-medium">{{ $t('realestate.request.districts') }}</p>
        <ChipToggle
          :items="districtItems"
          :selected="districts"
          :label="$t('realestate.request.districts')"
          @toggle="toggleDistrict"
        />
        <p class="text-muted-foreground text-xs">{{ $t('realestate.request.districtsHint') }}</p>
      </div>
      <div class="space-y-1.5">
        <Label for="request-note">{{ $t('realestate.request.note') }}</Label>
        <TextArea id="request-note" v-model="note" rows="3" maxlength="300" />
      </div>
    </div>
    <div class="flex justify-end gap-2 border-t p-4">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('common.save') }}</Button>
    </div>
  </form>
</template>
