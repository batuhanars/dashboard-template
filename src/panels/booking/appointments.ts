import type { Component } from 'vue'
import { CircleCheck, Clock3, ThumbsUp, UserX, X } from 'lucide-vue-next'
import type { TimeSlot } from '@/lib/calendar'
import type { Tone } from '@/lib/tones'

export const APPOINTMENT_STATUSES = ['pending', 'confirmed', 'done', 'noShow', 'cancelled'] as const
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number]

export interface Client {
  id: string
  name: string
  email: string
  phone: string
}

/** Adı `booking.service.<id>` metninden gelir. */
export interface Service {
  id: string
  /** Yarım saatin katı */
  minutes: number
  /** KDV dahil, TL */
  price: number
}

/** Unvanı `booking.role.<role>` metninden gelir. */
export interface Specialist {
  id: string
  name: string
  role: 'physio' | 'psychology' | 'nutrition'
  serviceIds: string[]
  /** Haftalık izin günü; 0 pazar. */
  dayOff: number
}

export interface Appointment extends TimeSlot {
  id: string
  client: Client
  serviceId: string
  specialistId: string
  /** Randevu alındığı andaki ücret; hizmetin fiyatı sonradan değişse de aynı kalır. */
  price: number
  status: AppointmentStatus
  note: string
}

export interface AppointmentDraft extends TimeSlot {
  clientId: string
  serviceId: string
  specialistId: string
  status: AppointmentStatus
  note: string
}

export const statusMeta: Record<AppointmentStatus, { tone: Tone; icon: Component }> = {
  pending: { tone: 'warning', icon: Clock3 },
  confirmed: { tone: 'info', icon: ThumbsUp },
  done: { tone: 'success', icon: CircleCheck },
  noShow: { tone: 'danger', icon: UserX },
  cancelled: { tone: 'neutral', icon: X },
}

/** Henüz sonuçlanmamış, yeri değiştirilebilir randevu. */
export const isOpen = ({ status }: Appointment) => status === 'pending' || status === 'confirmed'
