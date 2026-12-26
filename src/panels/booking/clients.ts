import dayjs from 'dayjs'
import { compareEvents } from '@/lib/calendar'
import type { Tone } from '@/lib/tones'
import { isOpen, type Appointment, type Client } from './appointments'

export const CLIENT_SEGMENTS = ['active', 'new', 'inactive'] as const
export type ClientSegment = (typeof CLIENT_SEGMENTS)[number]

export type ClientDraft = Omit<Client, 'id'>

export interface ClientSummary extends Client {
  /** İptaller dahil, yeniden eskiye */
  appointments: Appointment[]
  /** Tamamlanan görüşme sayısı */
  visits: number
  spent: number
  /** Geldiği görüşmelerin yüzdesi; henüz sonuçlanan yoksa null */
  attendance: number | null
  first: string | null
  last: string | null
  next: Appointment | null
  segment: ClientSegment
}

const NEW_DAYS = 30
const INACTIVE_DAYS = 45

export const segmentTone: Record<ClientSegment, Tone> = {
  active: 'success',
  new: 'info',
  inactive: 'warning',
}

export const phoneDigits = (phone: string) => phone.replace(/\D/g, '').slice(-10)

function summarize(client: Client, list: Appointment[], today: dayjs.Dayjs): ClientSummary {
  const appointments = [...list].sort((a, b) => compareEvents(b, a))
  const done = appointments.filter(({ status }) => status === 'done')
  const missed = appointments.filter(({ status }) => status === 'noShow').length
  const valid = appointments.filter(({ status }) => status !== 'cancelled')
  const first = valid.at(-1)?.date ?? null
  const last = done[0]?.date ?? null
  const next = appointments.filter(isOpen).at(-1) ?? null

  const isNew = !first || today.diff(first, 'day') < NEW_DAYS
  const isInactive = !next && (!last || today.diff(last, 'day') >= INACTIVE_DAYS)
  return {
    ...client,
    appointments,
    visits: done.length,
    spent: done.reduce((sum, { price }) => sum + price, 0),
    attendance: done.length + missed ? (done.length / (done.length + missed)) * 100 : null,
    first,
    last,
    next,
    segment: isNew ? 'new' : isInactive ? 'inactive' : 'active',
  }
}

/** Danışanların randevu geçmişinden türeyen özetleri. */
export function summarizeClients(
  clients: readonly Client[],
  appointments: readonly Appointment[],
  today: string,
): ClientSummary[] {
  const byClient = new Map<string, Appointment[]>()
  for (const appointment of appointments) {
    const list = byClient.get(appointment.client.id)
    if (list) list.push(appointment)
    else byClient.set(appointment.client.id, [appointment])
  }
  const day = dayjs(today)
  return clients.map((client) => summarize(client, byClient.get(client.id) ?? [], day))
}
