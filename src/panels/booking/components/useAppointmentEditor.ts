import { toast } from 'vue-sonner'
import { moveTo, toDateKey, toTime } from '@/lib/calendar'
import { isOpen, type Appointment, type AppointmentDraft, type Specialist } from '../appointments'
import { conflictOf, firstOpening } from '../schedule'
import { useBookingStore } from '../store'

/** Randevu açma, düzenleme ve taşıma; bütün sayfalar aynı davranışı kullanır. */
export function useAppointmentEditor() {
  const { t } = useI18n()
  const store = useBookingStore()

  const open = ref(false)
  const editing = ref<Appointment | null>(null)

  /** Uzmanın ana hizmeti; listenin ilki kısa ön görüşmedir. */
  const mainService = ({ serviceIds }: Specialist) => serviceIds[1] ?? serviceIds[0] ?? ''
  const minutesOf = (specialist: Specialist) =>
    store.services.find(({ id }) => id === mainService(specialist))?.minutes ?? 0

  /** Saat seçilmeden açılırsa boş yeri olan en yakın gün ve uzman önerilir. */
  function emptyDraft(preset: Partial<AppointmentDraft> = {}): AppointmentDraft {
    const from = preset.date ?? toDateKey(store.now)
    const candidates = store.specialists.filter(
      ({ id }) => !preset.specialistId || id === preset.specialistId,
    )
    const opening = preset.start
      ? null
      : firstOpening(from, candidates, minutesOf, store.appointments, store.now)
    const specialist = opening?.specialist ?? candidates[0]
    return {
      clientId: preset.clientId ?? '',
      serviceId: specialist ? mainService(specialist) : '',
      specialistId: specialist?.id ?? '',
      date: opening?.date ?? from,
      start: preset.start ?? '',
      end: '',
      status: 'confirmed',
      note: '',
    }
  }

  const draft = shallowRef<AppointmentDraft>(emptyDraft())

  function create(date?: string, startMinute?: number, specialistId?: string) {
    if (date && date < toDateKey(store.now)) {
      toast.error(t('booking.conflict.past'))
      return
    }
    editing.value = null
    draft.value = emptyDraft({
      ...(date && { date }),
      ...(startMinute !== undefined && { start: toTime(startMinute) }),
      ...(specialistId && { specialistId }),
    })
    open.value = true
  }

  function createFor(clientId: string) {
    editing.value = null
    draft.value = emptyDraft({ clientId })
    open.value = true
  }

  function edit(id: string) {
    const appointment = store.appointments.find((item) => item.id === id)
    if (!appointment) return
    const { client, id: _id, price: _price, ...rest } = appointment
    editing.value = appointment
    draft.value = { ...rest, clientId: client.id }
    open.value = true
  }

  function save(values: AppointmentDraft) {
    if (editing.value) store.edit(editing.value.id, values)
    else store.add(values)
    open.value = false
    toast.success(t(editing.value ? 'booking.toast.updated' : 'booking.toast.added'))
  }

  function move(id: string, date: string, startMinute?: number, specialistId?: string) {
    const previous = store.appointments.find((item) => item.id === id)
    if (!previous || !isOpen(previous)) return
    const next = {
      ...moveTo(previous, date, startMinute),
      specialistId: specialistId ?? previous.specialistId,
    }
    const isSame = (['date', 'start', 'specialistId'] as const).every(
      (key) => next[key] === previous[key],
    )
    const specialist = store.specialists.find((item) => item.id === next.specialistId)
    if (isSame || !specialist) return

    const reason = specialist.serviceIds.includes(previous.serviceId)
      ? conflictOf(next, specialist, store.appointments, { ignoreId: id, now: store.now })
      : 'service'
    if (reason) {
      toast.error(t('booking.toast.notMoved'), {
        description: t(`booking.conflict.${reason}`, { name: specialist.name }),
      })
      return
    }
    store.update(id, next)
    toast(t('booking.toast.moved'), {
      description: `${previous.client.name} · ${next.start}–${next.end}`,
      action: { label: t('common.undo'), onClick: () => store.update(id, previous) },
    })
  }

  return { open, editing, draft, create, createFor, edit, save, move }
}

export type AppointmentEditor = ReturnType<typeof useAppointmentEditor>
