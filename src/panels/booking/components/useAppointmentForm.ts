import { eventStart } from '@/lib/calendar'
import { APPOINTMENT_STATUSES, type AppointmentDraft } from '../appointments'
import { endOf, freeStarts, isDayOff } from '../schedule'
import { useBookingStore } from '../store'

/** Randevu formu: uzman, hizmet ve gün değiştikçe yalnızca boş saatler önerilir. */
export function useAppointmentForm(
  { initial, editingId }: { initial: AppointmentDraft; editingId?: string },
  onSave: (draft: AppointmentDraft) => void,
) {
  const { t } = useI18n()
  const store = useBookingStore()

  const fields = {
    clientId: ref<string | null>(initial.clientId || null),
    specialistId: ref(initial.specialistId),
    serviceId: ref(initial.serviceId),
    date: ref<string | null>(initial.date),
    start: ref(initial.start),
    status: ref(initial.status),
    note: ref(initial.note),
  }
  const { clientId, specialistId, serviceId, date, start, status, note } = fields

  const specialist = computed(() => store.specialists.find(({ id }) => id === specialistId.value))
  const services = computed(() =>
    store.services.filter(({ id }) => specialist.value?.serviceIds.includes(id)),
  )
  const minutes = computed(
    () => services.value.find(({ id }) => id === serviceId.value)?.minutes ?? 0,
  )
  const isOff = computed(
    () => !!specialist.value && !!date.value && isDayOff(specialist.value, date.value),
  )

  /** Düzenlenen randevunun yeri değişmediyse saati geçmişte de olsa geçerlidir. */
  const keepsPlace = computed(
    () =>
      !!editingId &&
      // İptal edilen randevunun saati başkasına verilmiş olabilir
      (initial.status !== 'cancelled' || status.value === 'cancelled') &&
      specialistId.value === initial.specialistId &&
      serviceId.value === initial.serviceId &&
      date.value === initial.date,
  )
  const starts = computed(() => {
    if (!specialist.value || !date.value || !minutes.value) return []
    const free = freeStarts(date.value, minutes.value, specialist.value, store.appointments, {
      ignoreId: editingId,
      now: store.now,
    })
    if (!keepsPlace.value || free.includes(initial.start)) return free
    return [...free, initial.start].sort()
  })

  watch(services, (list) => {
    if (!list.some(({ id }) => id === serviceId.value)) serviceId.value = list[0]?.id ?? ''
  })
  // Dolu ya da geçmiş saat seçili kalmaz; takvimden gelen saat uygun değilse de boş açılır
  watch(
    starts,
    (list) => {
      if (!list.includes(start.value)) start.value = ''
    },
    { immediate: true },
  )

  /** Başlamamış görüşme tamamlandı ya da gelmedi olarak işaretlenemez. */
  const statuses = computed(() => {
    const hasStarted =
      !!date.value &&
      !!start.value &&
      eventStart({ date: date.value, start: start.value }) <= store.now
    return APPOINTMENT_STATUSES.filter(
      (item) => hasStarted || item === status.value || (item !== 'done' && item !== 'noShow'),
    )
  })

  const submitted = ref(false)
  const errors = computed(() => ({
    clientId: submitted.value && !clientId.value ? t('validation.required') : '',
    start: submitted.value && !start.value ? t('booking.form.pickStart') : '',
  }))

  function submit() {
    submitted.value = true
    if (!clientId.value || !date.value || !start.value) return
    onSave({
      clientId: clientId.value,
      specialistId: specialistId.value,
      serviceId: serviceId.value,
      date: date.value,
      start: start.value,
      end: endOf(start.value, minutes.value),
      status: status.value,
      note: note.value.trim(),
    })
  }

  return {
    fields,
    errors,
    minutes,
    services,
    specialists: store.specialists,
    starts,
    isOff,
    statuses,
    submit,
  }
}
