<script setup lang="ts">
import { CalendarX2 } from 'lucide-vue-next'
import type { CalendarEvent } from '@/lib/calendar'
import { fromDateKey } from '@/lib/calendar'
import CalendarEventRow from './CalendarEventRow.vue'

const props = defineProps<{ days: string[]; today: string }>()
const emit = defineEmits<{ edit: [event: CalendarEvent] }>()

const { locale } = useI18n()
const store = useCalendarStore()

const groups = computed(() => {
  const format = new Intl.DateTimeFormat(locale.value, {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
  })
  return props.days
    .filter((date) => store.eventsByDay[date]?.length)
    .map((date) => ({
      date,
      label: format.format(fromDateKey(date)),
      events: store.eventsByDay[date] ?? [],
    }))
})
</script>

<template>
  <EmptyState v-if="!groups.length" :icon="CalendarX2" :title="$t('uiKit.calendar.empty')" />
  <div v-else class="divide-y">
    <section v-for="group in groups" :key="group.date" class="py-2">
      <h3
        class="px-5 py-1.5 text-xs font-semibold"
        :class="group.date === today ? 'text-primary' : 'text-muted-foreground'"
      >
        {{ group.label }}
        <template v-if="group.date === today"> · {{ $t('uiKit.calendar.today') }}</template>
      </h3>
      <CalendarEventRow
        v-for="event in group.events"
        :key="event.id"
        :event="event"
        @select="emit('edit', $event)"
      />
    </section>
  </div>
</template>
