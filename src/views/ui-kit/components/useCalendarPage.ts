import { toast } from 'vue-sonner'
import type { CalendarEvent, EventDraft } from '@/lib/calendar'
import { groupByDay, toDateKey, toTime } from '@/lib/calendar'
import { useCalendarItems } from './calendarCategories'

const DEFAULT_START_MINUTE = 9 * 60
const DEFAULT_DURATION = 60

/** Takvim sayfasının gezinme ve düzenleme durumu; etkinlikler store'da tutulur. */
export function useCalendarPage() {
  const { t } = useI18n()
  const store = useCalendarStore()
  const toItem = useCalendarItems()

  const today = computed(() => toDateKey(store.now))
  const navigation = useCalendarNavigation(today)
  const itemsByDay = computed(() => groupByDay(store.visibleEvents.map(toItem)))

  const editorOpen = ref(false)
  const editingId = ref<string | null>(null)
  const draft = ref<EventDraft>(emptyDraft(today.value))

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

  function edit(id: string) {
    const event = store.events.find((item) => item.id === id)
    if (!event) return
    const { id: _id, titleKey: _titleKey, ...rest } = event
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
      action: { label: t('gallery.feedback.undo'), onClick: () => store.restoreEvent(previous) },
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
    ...navigation,
    today,
    itemsByDay,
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
