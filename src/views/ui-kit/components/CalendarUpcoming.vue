<script setup lang="ts">
import { CalendarCheck2 } from 'lucide-vue-next'
import type { CalendarEvent } from '@/lib/calendar'
import { eventEnd, fromDateKey } from '@/lib/calendar'
import CalendarEventRow from './CalendarEventRow.vue'

const props = defineProps<{ today: string }>()
const emit = defineEmits<{ edit: [event: CalendarEvent] }>()

const MAX_ITEMS = 6

const { t, locale } = useI18n()
const store = useCalendarStore()

const upcoming = computed(() => {
  const format = new Intl.DateTimeFormat(locale.value, {
    day: 'numeric',
    month: 'short',
    weekday: 'short',
  })
  return store.visibleEvents
    .filter((event) => eventEnd(event) > store.now)
    .slice(0, MAX_ITEMS)
    .map((event) => ({
      event,
      dateLabel:
        event.date === props.today
          ? t('uiKit.calendar.today')
          : format.format(fromDateKey(event.date)),
    }))
})
</script>

<template>
  <PanelCard :title="$t('uiKit.calendar.upcoming')" flush content-class="pb-2">
    <CalendarEventRow
      v-for="item in upcoming"
      :key="item.event.id"
      :event="item.event"
      :date-label="item.dateLabel"
      @select="emit('edit', $event)"
    />
    <EmptyState
      v-if="!upcoming.length"
      :icon="CalendarCheck2"
      :title="$t('uiKit.calendar.empty')"
    />
  </PanelCard>
</template>
