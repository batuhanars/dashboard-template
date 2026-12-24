import { toast } from 'vue-sonner'
import type { CalendarEvent, EventCategory, EventDraft } from '@/lib/calendar'
import { compareEvents, eventStart, moveTo } from '@/lib/calendar'
import { i18n } from '@/lib/i18n'
import { buildCalendarEvents } from '@/lib/mocks/data/calendar'

const CHECK_INTERVAL_MS = 15_000
const MINUTE_MS = 60_000
/** Arka plandaki sekmede zamanlayıcı yavaşlar; bu süre içinde kaçan hatırlatma yine gösterilir. */
const GRACE_MS = 5 * MINUTE_MS
const REMINDER_TOAST_MS = 15_000

export const useCalendarStore = defineStore('calendar', () => {
  const auth = useAuthStore()

  const events = ref<CalendarEvent[]>(buildCalendarEvents(new Date()))
  const hiddenCategories = ref<EventCategory[]>([])
  const now = ref(new Date())
  const notified = ref<string[]>([])

  const visibleEvents = computed(() =>
    events.value
      .filter((event) => !hiddenCategories.value.includes(event.category))
      .sort(compareEvents),
  )
  const eventsByDay = computed(() => {
    const days: Record<string, CalendarEvent[]> = {}
    for (const event of visibleEvents.value) (days[event.date] ??= []).push(event)
    return days
  })

  function titleOf(event: CalendarEvent): string {
    return event.titleKey ? i18n.global.t(event.titleKey) : event.title
  }

  function toggleCategory(category: EventCategory): void {
    hiddenCategories.value = hiddenCategories.value.includes(category)
      ? hiddenCategories.value.filter((item) => item !== category)
      : [...hiddenCategories.value, category]
  }

  function addEvent(draft: EventDraft): void {
    events.value = [...events.value, { ...draft, id: `evt-${Date.now()}` }]
    checkReminders()
  }

  function updateEvent(id: string, draft: EventDraft): void {
    events.value = events.value.map((event) => (event.id === id ? { ...draft, id } : event))
    checkReminders()
  }

  function moveEvent(id: string, date: string, startMinute?: number): void {
    events.value = events.value.map((event) =>
      event.id === id ? moveTo(event, date, startMinute) : event,
    )
    checkReminders()
  }

  function removeEvent(id: string): void {
    events.value = events.value.filter((event) => event.id !== id)
  }

  /** Geri al: taşınan veya silinen etkinliği önceki hâliyle yerine koyar. */
  function restoreEvent(previous: CalendarEvent): void {
    events.value = [...events.value.filter((event) => event.id !== previous.id), previous]
  }

  function isDue(event: CalendarEvent, time: number): boolean {
    if (event.reminder === null) return false
    const start = eventStart(event).getTime()
    return time >= start - event.reminder * MINUTE_MS && time < start + GRACE_MS
  }

  function checkReminders(): void {
    now.value = new Date()
    if (!auth.isAuthenticated) return
    for (const event of events.value) {
      // Saat anahtarda: ertelenen etkinlik yeni saatinde tekrar hatırlatılır
      const key = `${event.id}|${event.date}|${event.start}|${event.reminder}`
      if (notified.value.includes(key) || !isDue(event, now.value.getTime())) continue
      notified.value = [...notified.value, key]
      toast.info(titleOf(event), {
        description: i18n.global.t('uiKit.calendar.reminderToast', { time: event.start }),
        duration: REMINDER_TOAST_MS,
      })
    }
  }

  // Store uygulama boyunca yaşar: takvim bir kez açıldıktan sonra diğer sayfalarda da hatırlatır
  useIntervalFn(checkReminders, CHECK_INTERVAL_MS, { immediateCallback: true })

  return {
    events,
    hiddenCategories,
    now,
    visibleEvents,
    eventsByDay,
    titleOf,
    toggleCategory,
    addEvent,
    updateEvent,
    moveEvent,
    removeEvent,
    restoreEvent,
  }
})
