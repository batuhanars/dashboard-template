import type { Ref } from 'vue'
import type { CalendarView } from '@/lib/calendar'
import { fromDateKey, shiftAnchor, visibleDays } from '@/lib/calendar'

/** Takvimde gezinme: görünüm, bakılan gün ve ekrandaki günler. */
export function useCalendarNavigation(
  today: Ref<string>,
  initial: { view?: CalendarView; anchor?: string } = {},
) {
  const { locale } = useI18n()

  const view = ref<CalendarView>(initial.view ?? 'month')
  const anchor = ref(initial.anchor ?? today.value)
  const days = computed(() => visibleDays(anchor.value, view.value))
  /** Listede ay görünümü komşu ayların günlerini göstermez. */
  const agendaDays = computed(() =>
    view.value === 'month'
      ? days.value.filter((day) => day.slice(0, 7) === anchor.value.slice(0, 7))
      : days.value,
  )

  const periodLabel = computed(() => {
    const date = fromDateKey(anchor.value)
    const full = { day: 'numeric', month: 'long', year: 'numeric' } as const
    if (view.value === 'month')
      return new Intl.DateTimeFormat(locale.value, { month: 'long', year: 'numeric' }).format(date)
    if (view.value === 'day')
      return new Intl.DateTimeFormat(locale.value, { ...full, weekday: 'long' }).format(date)
    const [first = anchor.value] = days.value
    const last = days.value.at(-1) ?? first
    return new Intl.DateTimeFormat(locale.value, full).formatRange(
      fromDateKey(first),
      fromDateKey(last),
    )
  })

  function shift(direction: 1 | -1) {
    anchor.value = shiftAnchor(anchor.value, view.value, direction)
  }

  function goToday() {
    anchor.value = today.value
  }

  function openDay(date: string) {
    anchor.value = date
    view.value = 'day'
  }

  return { view, anchor, days, agendaDays, periodLabel, shift, goToday, openDay }
}
