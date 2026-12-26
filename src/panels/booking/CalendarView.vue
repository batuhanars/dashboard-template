<script setup lang="ts">
import { APPOINTMENT_STATUSES, statusMeta } from './appointments'
import AppointmentSheet from './components/AppointmentSheet.vue'
import { useAppointmentEditor } from './components/useAppointmentEditor'
import { useBookingCalendar } from './components/useBookingCalendar'
import { CLOSING_HOUR, OPENING_HOUR } from './schedule'
import { useBookingStore } from './store'
import { toneBarClass } from '@/lib/tones'

const HOUR_HEIGHT = 60

const calendar = useBookingCalendar()
const { view, anchor, days, agendaDays, periodLabel, today, now, itemsByDay } = calendar
const { specialistId, shown, lanes, isClosed } = calendar
const editor = useAppointmentEditor()

const { specialists } = useBookingStore()
const options = specialists.map(({ id, name }) => ({ value: id, label: name }))
/** İptaller takvimde yer tutmaz, çizilmez. */
const legend = APPOINTMENT_STATUSES.filter((status) => status !== 'cancelled')

const isWide = useMediaQuery('(min-width: 768px)')
// Dar ekranda sütunlar sığmaz: liste gösterilir, tek uzmanın günü ızgarada kalır
const showAgenda = computed(
  () => !isWide.value && !(view.value === 'day' && shown.value.length === 1),
)

const create = (date: string, startMinute?: number, lane?: string) =>
  editor.create(date, startMinute, lane ?? specialistId.value ?? undefined)
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-xl font-bold tracking-tight">{{ $t('booking.nav.calendar') }}</h1>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('booking.calendar.subtitle') }}</p>
    </div>
    <PanelCard flush content-class="overflow-hidden rounded-xl">
      <CalendarToolbar
        v-model:view="view"
        :label="periodLabel"
        :create-label="$t('booking.form.new')"
        @shift="calendar.shift"
        @today="calendar.goToday"
        @create="
          editor.create(anchor < today ? today : anchor, undefined, specialistId ?? undefined)
        "
      >
        <SearchSelect
          v-model="specialistId"
          :items="options"
          :clearable="view !== 'week'"
          class="w-full sm:w-48"
          :placeholder="$t('booking.calendar.allSpecialists')"
        />
      </CalendarToolbar>
      <CalendarAgenda
        v-if="showAgenda"
        :days="agendaDays"
        :today="today"
        :items-by-day="itemsByDay"
        @edit="editor.edit"
      />
      <CalendarMonth
        v-else-if="view === 'month'"
        :days="days"
        :anchor="anchor"
        :today="today"
        :items-by-day="itemsByDay"
        @create="create"
        @edit="editor.edit"
        @move="editor.move"
        @open-day="calendar.openDay"
      />
      <CalendarTimeGrid
        v-else
        :days="days"
        :today="today"
        :now="now"
        :items-by-day="itemsByDay"
        :lanes="lanes"
        :from-hour="OPENING_HOUR"
        :to-hour="CLOSING_HOUR"
        :hour-height="HOUR_HEIGHT"
        :is-closed="isClosed"
        @create="create"
        @edit="editor.edit"
        @move="editor.move"
        @open-day="calendar.openDay"
      />
      <ul class="text-muted-foreground flex flex-wrap gap-x-5 gap-y-2 border-t px-5 py-3 text-xs">
        <li v-for="status in legend" :key="status" class="flex items-center gap-2">
          <span class="size-2 rounded-full" :class="toneBarClass[statusMeta[status].tone]" />
          {{ $t(`booking.status.${status}`) }}
        </li>
      </ul>
    </PanelCard>
    <AppointmentSheet :editor="editor" />
  </div>
</template>
