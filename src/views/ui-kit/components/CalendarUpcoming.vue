<script setup lang="ts">
import { CalendarCheck2 } from 'lucide-vue-next'
import { eventEnd, fromDateKey } from '@/lib/calendar'
import { useCalendarItems } from './calendarCategories'

const props = defineProps<{ today: string }>()
const emit = defineEmits<{ edit: [id: string] }>()

const MAX_ITEMS = 6

const { t, locale } = useI18n()
const store = useCalendarStore()
const toItem = useCalendarItems()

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
      item: toItem(event),
      dateLabel:
        event.date === props.today ? t('calendar.today') : format.format(fromDateKey(event.date)),
    }))
})
</script>

<template>
  <PanelCard :title="$t('uiKit.calendar.upcoming')" flush content-class="pb-2">
    <CalendarEventRow
      v-for="{ item, dateLabel } in upcoming"
      :key="item.id"
      :item="item"
      :date-label="dateLabel"
      @select="emit('edit', item.id)"
    />
    <EmptyState v-if="!upcoming.length" :icon="CalendarCheck2" :title="$t('calendar.empty')" />
  </PanelCard>
</template>
