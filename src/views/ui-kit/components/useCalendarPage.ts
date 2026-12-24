import { toast } from 'vue-sonner'
import type { CalendarEvent, CalendarView, EventDraft } from '@/lib/calendar'
import { fromDateKey, shiftAnchor, toDateKey, toTime, visibleDays } from '@/lib/calendar'

const DEFAULT_START_MINUTE = 9 * 60
const DEFAULT_DURATION = 60

/** Takvim sayfasının gezinme ve düzenleme durumu; etkinlikler store'da tutulur. */
export function useCalendarPage() {
  const { t, locale } = useI18n()
  const store = useCalendarStore()

  const view = ref<CalendarView>('month')
  const today = computed(() => toDateKey(store.now))
  const anchor = ref(today.value)
  const days = computed(() => visibleDays(anchor.value, view.value))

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

  const editorOpen = ref(false)
  const editingId = ref<string | null>(null)
  const draft = ref<EventDraft>(emptyDraft(anchor.value))

  function emptyDraft(date: string, startMinute = DEFAULT_START_MINUTE): EventDraft {
    return {
      title: '',
      category: 'meeting',
      date,
      start: toTime(startMinute),
      end: toTime(startMinute + DEFAULT_DURATION),
      reminder: 10,
      note: '',
    }
  }

  function createAt(date: string, startMinute?: number) {
    editingId.value = null
    draft.value = emptyDraft(date, startMinute)
    editorOpen.value = true
  }

  function edit(event: CalendarEvent) {
    const { id, titleKey: _titleKey, ...rest } = event
    editingId.value = id
    draft.value = { ...rest, title: store.titleOf(event) }
    editorOpen.value = true
  }

  function save(values: EventDraft) {
    // Önce onay: kayıtla birlikte bir hatırlatma çıkarsa en üstte o görünür
    toast.success(t(editingId.value ? 'uiKit.calendar.updated' : 'uiKit.calendar.added'))
    if (editingId.value) store.updateEvent(editingId.value, values)
    else store.addEvent(values)
    editorOpen.value = false
  }

  function toastWithUndo(message: string, previous: CalendarEvent) {
    toast(message, {
      description: store.titleOf(previous),
      action: { label: t('uiKit.feedback.undo'), onClick: () => store.restoreEvent(previous) },
    })
  }

  function remove() {
    const previous = store.events.find((event) => event.id === editingId.value)
    editorOpen.value = false
    if (!previous) return
    store.removeEvent(previous.id)
    toastWithUndo(t('uiKit.calendar.deleted'), previous)
  }

  function move(id: string, date: string, startMinute?: number) {
    const previous = store.events.find((event) => event.id === id)
    if (!previous) return
    if (
      previous.date === date &&
      (startMinute === undefined || toTime(startMinute) === previous.start)
    )
      return
    store.moveEvent(id, date, startMinute)
    toastWithUndo(t('uiKit.calendar.moved'), previous)
  }

  return {
    view,
    today,
    anchor,
    days,
    periodLabel,
    shift,
    goToday,
    openDay,
    editorOpen,
    editingId,
    draft,
    createAt,
    edit,
    save,
    remove,
    move,
  }
}
