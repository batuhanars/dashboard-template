<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { toast } from 'vue-sonner'

const { t } = useI18n()

const MIN_TITLE_LENGTH = 3

const schema = computed(() =>
  toTypedSchema(
    z.object({
      title: z
        .string()
        .min(MIN_TITLE_LENGTH, t('validation.minLength', { n: MIN_TITLE_LENGTH })),
      contact: z.string().min(1, t('validation.required')).email(t('validation.email')),
    }),
  ),
)

const { handleSubmit, resetForm } = useForm({
  validationSchema: schema,
  initialValues: { title: '', contact: '' },
})

const onSubmit = handleSubmit(() => {
  toast.success(t('uiKit.feedback.toast.success'))
  resetForm()
})
</script>

<template>
  <PanelCard :title="$t('uiKit.forms.validation')" :subtitle="$t('uiKit.forms.validationDesc')">
    <form class="space-y-4" novalidate @submit="onSubmit">
      <FormField
        name="title"
        :label="$t('uiKit.forms.projectName')"
        :placeholder="$t('uiKit.forms.projectPlaceholder')"
      />
      <FormField
        name="contact"
        type="email"
        :label="$t('users.columns.email')"
        placeholder="ornek@eposta.com"
      />
      <div class="flex gap-2">
        <Button type="submit">{{ $t('common.save') }}</Button>
        <Button type="button" variant="ghost" @click="resetForm()">
          {{ $t('uiKit.forms.reset') }}
        </Button>
      </div>
    </form>
  </PanelCard>
</template>
