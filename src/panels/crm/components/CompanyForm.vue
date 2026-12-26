<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useField, useForm } from 'vee-validate'
import { z } from 'zod'
import { isPhone } from '@/lib/phone'
import { foldText } from '@/lib/search'
import type { CompanyDraft } from '../customers'
import { SECTORS, type Company, type Sector } from '../deals'
import { useCrmStore } from '../store'

const props = defineProps<{ initial: Company | null }>()
const emit = defineEmits<{ save: [draft: CompanyDraft]; cancel: [] }>()

const { t } = useI18n()
const store = useCrmStore()

const isTaken = (name: string) =>
  store.companies.some(
    (company) => company.id !== props.initial?.id && foldText(company.name) === foldText(name),
  )
const schema = computed(() => {
  const required = z.string().trim().min(1, t('validation.required'))
  return toTypedSchema(
    z.object({
      name: required.refine((value) => !isTaken(value), t('crm.customer.nameTaken')),
      sector: z.enum(SECTORS),
      contactName: required,
      phone: z.union([
        z.literal(''),
        z.string().trim().refine(isPhone, t('crm.customer.invalidPhone')),
      ]),
      email: z.union([z.literal(''), z.string().trim().email(t('validation.email'))]),
    }),
  )
})

const { handleSubmit } = useForm({
  validationSchema: schema,
  initialValues: {
    name: props.initial?.name ?? '',
    sector: props.initial?.sector ?? SECTORS[0],
    contactName: props.initial?.contact.name ?? '',
    phone: props.initial?.contact.phone ?? '',
    email: props.initial?.contact.email ?? '',
  },
})
const { value: sector } = useField<Sector>('sector')
const onSubmit = handleSubmit(({ name, contactName, phone, email, sector: chosen }) =>
  emit('save', { name, sector: chosen, contact: { name: contactName, phone, email } }),
)
</script>

<template>
  <form class="min-h-0 flex-1 overflow-y-auto" novalidate @submit="onSubmit">
    <div class="space-y-4 px-4 pb-2">
      <FormField name="name" :label="$t('crm.customer.name')" />
      <div class="space-y-1.5">
        <Label for="company-sector">{{ $t('crm.field.sector') }}</Label>
        <Select v-model="sector">
          <SelectTrigger id="company-sector" class="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem v-for="item in SECTORS" :key="item" :value="item">
              {{ $t(`crm.sector.${item}`) }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <FormField name="contactName" :label="$t('crm.customer.contactName')" />
      <FormField
        name="phone"
        type="tel"
        placeholder="05xx xxx xx xx"
        :label="$t('crm.customer.phoneOptional')"
      />
      <FormField name="email" type="email" :label="$t('crm.customer.emailOptional')" />
    </div>
    <div class="flex justify-end gap-2 p-4">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('common.save') }}</Button>
    </div>
  </form>
</template>
