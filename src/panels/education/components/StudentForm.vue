<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import { isPhone } from '@/lib/phone'
import type { Student } from '../enrollments'
import { useEducationStore } from '../store'
import type { StudentDraft } from '../students'

const props = defineProps<{ initial: Student | null }>()
const emit = defineEmits<{ save: [draft: StudentDraft]; cancel: [] }>()

const { t } = useI18n()
const store = useEducationStore()

const isTaken = (email: string) =>
  store.students.some(
    (student) =>
      student.id !== props.initial?.id && student.email.toLowerCase() === email.toLowerCase(),
  )
const schema = computed(() => {
  const required = z.string().trim().min(1, t('validation.required'))
  return toTypedSchema(
    z.object({
      name: required,
      email: required
        .email(t('validation.email'))
        .refine((value) => !isTaken(value), t('education.student.emailTaken')),
      phone: z.union([
        z.literal(''),
        z.string().trim().refine(isPhone, t('education.student.invalidPhone')),
      ]),
    }),
  )
})

const { handleSubmit } = useForm({
  validationSchema: schema,
  initialValues: {
    name: props.initial?.name ?? '',
    email: props.initial?.email ?? '',
    phone: props.initial?.phone ?? '',
  },
})
const onSubmit = handleSubmit((values) => emit('save', values))
</script>

<template>
  <form class="min-h-0 flex-1 overflow-y-auto" novalidate @submit="onSubmit">
    <div class="space-y-4 px-4 pb-2">
      <FormField name="name" :label="$t('education.student.name')" />
      <FormField name="email" type="email" :label="$t('education.student.email')" />
      <FormField
        name="phone"
        type="tel"
        placeholder="05xx xxx xx xx"
        :label="$t('education.student.phoneOptional')"
      />
    </div>
    <div class="flex justify-end gap-2 p-4">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('common.save') }}</Button>
    </div>
  </form>
</template>
