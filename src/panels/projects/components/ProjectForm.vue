<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useField, useForm } from 'vee-validate'
import { z } from 'zod'
import type { Project, ProjectDraft } from '../projects'
import { useProjectsStore } from '../store'

const MIN_WEEKS = 4
const MAX_WEEKS = 52
const DEFAULT_WEEKS = '12'

/** Yeni projede başlangıç ve süre de sorulur; sonra tarihler zaman çizelgesinden değişir. */
const props = defineProps<{ initial: Project | null }>()
const emit = defineEmits<{
  save: [draft: ProjectDraft, start: string, weeks: number]
  cancel: []
}>()

const { t } = useI18n()
const store = useProjectsStore()

const schema = computed(() => {
  const required = z.string().trim().min(1, t('validation.required'))
  return toTypedSchema(
    z.object({
      name: required,
      client: required,
      leadId: required,
      start: z.string({ invalid_type_error: t('validation.required') }),
      weeks: required.refine(
        (text) => /^\d+$/.test(text) && Number(text) >= MIN_WEEKS && Number(text) <= MAX_WEEKS,
        t('projects.edit.invalidWeeks', { min: MIN_WEEKS, max: MAX_WEEKS }),
      ),
    }),
  )
})
const { handleSubmit, errors } = useForm({
  validationSchema: schema,
  initialValues: {
    name: props.initial?.name ?? '',
    client: props.initial?.client ?? '',
    leadId: props.initial?.leadId ?? store.members[0]?.id ?? '',
    start: store.today,
    weeks: DEFAULT_WEEKS,
  },
})
const { value: leadId } = useField<string>('leadId')
const { value: start } = useField<string | null>('start')
const memberItems = computed(() =>
  store.members.map(({ id, name }) => ({ value: id, label: name })),
)
const submit = handleSubmit(({ start: from, weeks, ...draft }) =>
  emit('save', draft, from, Number(weeks)),
)
</script>

<template>
  <form class="space-y-4 px-4 pb-4" novalidate @submit="submit">
    <FormField name="name" :label="$t('projects.edit.name')" />
    <FormField name="client" :label="$t('projects.client')" />
    <ChoiceSelect
      id="project-lead"
      v-model="leadId"
      :label="$t('projects.lead')"
      :items="memberItems"
    />
    <div v-if="!initial" class="grid grid-cols-2 items-start gap-3">
      <div class="space-y-1.5">
        <Label for="project-start">{{ $t('projects.edit.start') }}</Label>
        <DatePicker id="project-start" v-model="start" class="w-full" :invalid="!!errors.start" />
        <p v-if="errors.start" class="text-destructive text-xs">{{ errors.start }}</p>
      </div>
      <FormField name="weeks" inputmode="numeric" :label="$t('projects.edit.weeks')" />
    </div>
    <p class="text-muted-foreground text-xs">
      {{ $t(initial ? 'projects.edit.datesHint' : 'projects.edit.phasesHint') }}
    </p>
    <div class="flex justify-end gap-2 pt-1">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('common.save') }}</Button>
    </div>
  </form>
</template>
