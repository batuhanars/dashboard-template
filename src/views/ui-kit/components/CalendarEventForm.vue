<script setup lang="ts">
import { useField, useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { Trash2 } from 'lucide-vue-next'
import { z } from 'zod'
import type { EventDraft } from '@/lib/calendar'
import { EVENT_CATEGORIES } from '@/lib/calendar'

const props = defineProps<{ initial: EventDraft; editing: boolean }>()
const emit = defineEmits<{ save: [values: EventDraft]; remove: []; cancel: [] }>()

const NO_REMINDER = 'none'
const REMINDER_OPTIONS = [NO_REMINDER, '0', '10', '30', '60', '1440']

const { t } = useI18n()

const schema = computed(() => {
  const required = z.string().trim().min(1, t('validation.required'))
  return toTypedSchema(
    z
      .object({
        title: required,
        category: z.enum(['meeting', 'task', 'reminder']),
        date: required,
        start: required,
        end: required,
        reminder: z.string(),
        note: z.string(),
      })
      .refine((values) => values.end > values.start, {
        path: ['end'],
        message: t('uiKit.calendar.endAfterStart'),
      }),
  )
})

const { handleSubmit } = useForm({
  validationSchema: schema,
  initialValues: {
    ...props.initial,
    reminder: props.initial.reminder === null ? NO_REMINDER : String(props.initial.reminder),
  },
})
const { value: category } = useField<EventDraft['category']>('category')
const { value: reminder } = useField<string>('reminder')

const onSubmit = handleSubmit((values) =>
  emit('save', {
    ...values,
    reminder: values.reminder === NO_REMINDER ? null : Number(values.reminder),
  }),
)
</script>

<template>
  <form class="min-h-0 flex-1 overflow-y-auto" novalidate @submit="onSubmit">
    <div class="space-y-4 px-4 pb-2">
      <FormField
        name="title"
        :label="$t('uiKit.calendar.field.title')"
        :placeholder="$t('uiKit.calendar.field.titlePlaceholder')"
      />
      <div class="space-y-1.5">
        <Label for="event-category">{{ $t('uiKit.calendar.field.category') }}</Label>
        <Select v-model="category">
          <SelectTrigger id="event-category" class="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem v-for="item in EVENT_CATEGORIES" :key="item" :value="item">
              {{ $t(`uiKit.calendar.category.${item}`) }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <FormField name="date" type="date" :label="$t('uiKit.calendar.field.date')" />
      <div class="grid grid-cols-2 gap-3">
        <FormField name="start" type="time" :label="$t('uiKit.calendar.field.start')" />
        <FormField name="end" type="time" :label="$t('uiKit.calendar.field.end')" />
      </div>
      <div class="space-y-1.5">
        <Label for="event-reminder">{{ $t('uiKit.calendar.field.reminder') }}</Label>
        <Select v-model="reminder">
          <SelectTrigger id="event-reminder" class="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem v-for="item in REMINDER_OPTIONS" :key="item" :value="item">
              {{ $t(`uiKit.calendar.reminder.${item}`) }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <FormField name="note" :label="$t('uiKit.calendar.field.note')" />
    </div>
    <!-- Alta sabitlenmez: sağ alttaki bildirimler butonları örter -->
    <div class="flex items-center gap-2 p-4">
      <Button
        v-if="editing"
        type="button"
        variant="ghost"
        class="text-destructive hover:text-destructive mr-auto"
        @click="emit('remove')"
      >
        <Trash2 />{{ $t('common.delete') }}
      </Button>
      <Button
        type="button"
        variant="outline"
        :class="!editing && 'ml-auto'"
        @click="emit('cancel')"
      >
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('common.save') }}</Button>
    </div>
  </form>
</template>
