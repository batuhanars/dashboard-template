import type { Component } from 'vue'
import { Check, ThumbsUp, UserX, X } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { eventStart } from '@/lib/calendar'
import { isOpen, type Appointment, type AppointmentStatus } from '../appointments'
import { conflictOf } from '../schedule'
import { useBookingStore } from '../store'

export interface AppointmentAction {
  status: AppointmentStatus
  icon: Component
}

/** Randevunun durumuna göre yapılabilecekler; her değişiklik bildirimden geri alınabilir. */
export function useAppointmentActions() {
  const { t } = useI18n()
  const store = useBookingStore()

  function actionsOf(item: Appointment): AppointmentAction[] {
    if (!isOpen(item)) return []
    const cancel: AppointmentAction = { status: 'cancelled', icon: X }
    if (eventStart(item) <= store.now)
      return [{ status: 'done', icon: Check }, { status: 'noShow', icon: UserX }, cancel]
    return item.status === 'pending' ? [{ status: 'confirmed', icon: ThumbsUp }, cancel] : [cancel]
  }

  function undo(previous: Appointment) {
    const current = store.appointments.find(({ id }) => id === previous.id)
    const specialist = store.specialists.find(({ id }) => id === previous.specialistId)
    // İptalden sonra saat başkasına verilmiş olabilir
    const isTaken =
      current?.status === 'cancelled' &&
      specialist &&
      conflictOf(previous, specialist, store.appointments, { ignoreId: previous.id }) === 'busy'
    if (isTaken) {
      toast.error(t('booking.conflict.busy', { name: specialist.name }))
      return
    }
    store.setStatus(previous.id, previous.status)
  }

  function apply(item: Appointment, status: AppointmentStatus) {
    store.setStatus(item.id, status)
    toast.success(t(`booking.toast.${status}`, { name: item.client.name }), {
      action: { label: t('common.undo'), onClick: () => undo(item) },
    })
  }

  return { actionsOf, apply }
}
