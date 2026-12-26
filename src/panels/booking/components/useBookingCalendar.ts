import { CALENDAR_VIEWS, groupByDay, toDateKey } from '@/lib/calendar'
import type { CalendarItem, CalendarLane } from '@/lib/calendar'
import { isOpen, statusMeta, type Appointment } from '../appointments'
import { isDayOff } from '../schedule'
import { isActive } from '../stats'
import { useBookingStore } from '../store'

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/

/** Randevu takvimi: gün görünümünde her uzman bir sütundur, haftada tek uzman gösterilir. */
export function useBookingCalendar() {
  const { t } = useI18n()
  const route = useRoute()
  const { appointments, now } = storeToRefs(useBookingStore())
  const { specialists } = useBookingStore()

  const today = computed(() => toDateKey(now.value))
  const { date, view: queryView } = route.query
  const navigation = useCalendarNavigation(today, {
    view: CALENDAR_VIEWS.find((item) => item === queryView) ?? 'day',
    anchor: typeof date === 'string' && ISO_DAY.test(date) ? date : undefined,
  })
  const { view, days } = navigation

  const chosen = ref<string | null>(null)
  // Dört uzmanın haftası yan yana okunmaz: haftada seçim yoksa ilk uzman gösterilir
  const specialistId = computed({
    get: () => chosen.value ?? (view.value === 'week' ? (specialists[0]?.id ?? null) : null),
    set: (value) => (chosen.value = value),
  })
  const shown = computed(() =>
    specialists.filter(({ id }) => !specialistId.value || id === specialistId.value),
  )

  const toItem = (appointment: Appointment): CalendarItem => ({
    id: appointment.id,
    date: appointment.date,
    start: appointment.start,
    end: appointment.end,
    title: appointment.client.name,
    detail: t(`booking.service.${appointment.serviceId}`),
    kind: t(`booking.status.${appointment.status}`),
    lane: appointment.specialistId,
    locked: !isOpen(appointment),
    ...statusMeta[appointment.status],
  })
  const itemsByDay = computed(() => {
    const visible = new Set(days.value)
    const ids = new Set(shown.value.map(({ id }) => id))
    return groupByDay(
      appointments.value
        .filter((item) => isActive(item) && visible.has(item.date) && ids.has(item.specialistId))
        .map(toItem),
    )
  })

  const lanes = computed<CalendarLane[] | undefined>(() =>
    view.value === 'day'
      ? shown.value.map((item) => ({
          id: item.id,
          name: item.name,
          hint: t(
            isDayOff(item, navigation.anchor.value) ? 'booking.off' : `booking.role.${item.role}`,
          ),
        }))
      : undefined,
  )
  const isClosed = (day: string, lane?: string) => {
    const specialist = specialists.find(({ id }) => id === (lane ?? specialistId.value))
    return !!specialist && isDayOff(specialist, day)
  }

  return { ...navigation, today, now, specialistId, shown, itemsByDay, lanes, isClosed }
}
