<script setup lang="ts">
import type { EventDraft } from '@/lib/calendar'
import CalendarEventForm from './CalendarEventForm.vue'

defineProps<{ draft: EventDraft; editing: boolean }>()
const emit = defineEmits<{ save: [values: EventDraft]; remove: [] }>()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <SheetTitle>
          {{ $t(editing ? 'uiKit.calendar.editTitle' : 'uiKit.calendar.newTitle') }}
        </SheetTitle>
        <SheetDescription>{{ $t('uiKit.calendar.formDesc') }}</SheetDescription>
      </SheetHeader>
      <CalendarEventForm
        :initial="draft"
        :editing="editing"
        @save="emit('save', $event)"
        @remove="emit('remove')"
        @cancel="open = false"
      />
    </SheetContent>
  </Sheet>
</template>
