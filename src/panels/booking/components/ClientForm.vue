<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import type { Client } from '../appointments'
import { phoneDigits, type ClientDraft } from '../clients'
import { useBookingStore } from '../store'

/** Alan kodu dahil, ülke kodu isteğe bağlı. */
const PHONE = /^[+\d][\d\s()-]*$/
const PHONE_DIGITS = 10

const props = defineProps<{ initial: Client | null }>()
const emit = defineEmits<{ save: [draft: ClientDraft]; cancel: [] }>()

const { t } = useI18n()
const store = useBookingStore()

const schema = computed(() => {
  const required = z.string().trim().min(1, t('validation.required'))
  return toTypedSchema(
    z.object({
      name: required,
      phone: required.superRefine((value, context) => {
        if (!value) return
        const digits = phoneDigits(value)
        if (!PHONE.test(value) || digits.length < PHONE_DIGITS) {
          context.addIssue({ code: 'custom', message: t('booking.client.invalidPhone') })
          return
        }
        const owner = store.clients.find(
          ({ id, phone }) => id !== props.initial?.id && phoneDigits(phone) === digits,
        )
        if (owner)
          context.addIssue({
            code: 'custom',
            message: t('booking.client.phoneTaken', { name: owner.name }),
          })
      }),
      email: z.union([z.literal(''), z.string().trim().email(t('validation.email'))]),
    }),
  )
})

const { handleSubmit } = useForm({
  validationSchema: schema,
  initialValues: {
    name: props.initial?.name ?? '',
    phone: props.initial?.phone ?? '',
    email: props.initial?.email ?? '',
  },
})
const onSubmit = handleSubmit((values) => emit('save', values))
</script>

<template>
  <form class="min-h-0 flex-1 overflow-y-auto" novalidate @submit="onSubmit">
    <div class="space-y-4 px-4 pb-2">
      <FormField name="name" :label="$t('booking.client.name')" />
      <FormField
        name="phone"
        type="tel"
        placeholder="05xx xxx xx xx"
        :label="$t('booking.client.phone')"
      />
      <FormField name="email" type="email" :label="$t('booking.client.emailOptional')" />
    </div>
    <div class="flex justify-end gap-2 p-4">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('common.save') }}</Button>
    </div>
  </form>
</template>
