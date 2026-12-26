<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useField, useForm } from 'vee-validate'
import { z } from 'zod'
import { isPhone } from '@/lib/phone'
import { foldText } from '@/lib/search'
import { CONTACT_KINDS, type Contact, type ContactDraft, type ContactKind } from '../contacts'
import { useFinanceStore } from '../store'

const props = defineProps<{ initial: Contact | null }>()
const emit = defineEmits<{ save: [draft: ContactDraft]; cancel: [] }>()

const { t } = useI18n()
const store = useFinanceStore()

const isTaken = (name: string) =>
  store.contacts.some(
    (contact) => contact.id !== props.initial?.id && foldText(contact.name) === foldText(name),
  )
const schema = computed(() => {
  const required = z.string().trim().min(1, t('validation.required'))
  return toTypedSchema(
    z.object({
      name: required.refine((value) => !isTaken(value), t('finance.account.nameTaken')),
      kind: z.enum(CONTACT_KINDS),
      person: required,
      phone: z.union([
        z.literal(''),
        z.string().trim().refine(isPhone, t('finance.account.invalidPhone')),
      ]),
      email: z.union([z.literal(''), z.string().trim().email(t('validation.email'))]),
    }),
  )
})

const { handleSubmit } = useForm({
  validationSchema: schema,
  initialValues: {
    name: props.initial?.name ?? '',
    kind: props.initial?.kind ?? CONTACT_KINDS[0],
    person: props.initial?.person ?? '',
    phone: props.initial?.phone ?? '',
    email: props.initial?.email ?? '',
  },
})
const { value: kind } = useField<ContactKind>('kind')
const onSubmit = handleSubmit((values) => emit('save', values))
</script>

<template>
  <form class="min-h-0 flex-1 overflow-y-auto" novalidate @submit="onSubmit">
    <div class="space-y-4 px-4 pb-2">
      <FormField name="name" :label="$t('finance.account.companyName')" />
      <!-- Hareketleri olan carinin türü değişmez -->
      <div v-if="!initial" class="space-y-1.5">
        <Label for="contact-kind">{{ $t('finance.account.kindLabel') }}</Label>
        <Select v-model="kind">
          <SelectTrigger id="contact-kind" class="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem v-for="item in CONTACT_KINDS" :key="item" :value="item">
              {{ $t(`finance.account.kind.${item}`) }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <FormField name="person" :label="$t('finance.account.person')" />
      <FormField
        name="phone"
        type="tel"
        placeholder="05xx xxx xx xx"
        :label="$t('finance.account.phoneOptional')"
      />
      <FormField name="email" type="email" :label="$t('finance.account.emailOptional')" />
    </div>
    <div class="flex justify-end gap-2 p-4">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('common.save') }}</Button>
    </div>
  </form>
</template>
