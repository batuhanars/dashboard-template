import { BellRing, CircleCheck, Users } from 'lucide-vue-next'
import type { Component } from 'vue'
import type { CalendarEvent, CalendarItem, EventCategory } from '@/lib/calendar'
import type { Tone } from '@/lib/tones'

export const categoryMeta: Record<EventCategory, { icon: Component; tone: Tone }> = {
  meeting: { icon: Users, tone: 'info' },
  task: { icon: CircleCheck, tone: 'success' },
  reminder: { icon: BellRing, tone: 'warning' },
}

/** Etkinliği takvim bileşenlerinin çizdiği kayda çevirir. */
export function useCalendarItems() {
  const { t } = useI18n()
  const store = useCalendarStore()

  return (event: CalendarEvent): CalendarItem => ({
    id: event.id,
    date: event.date,
    start: event.start,
    end: event.end,
    title: store.titleOf(event),
    kind: t(`uiKit.calendar.category.${event.category}`),
    ...categoryMeta[event.category],
  })
}
