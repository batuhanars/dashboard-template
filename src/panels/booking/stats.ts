import dayjs from 'dayjs'
import { toMinutes } from '@/lib/calendar'
import type { Period } from '@/lib/period'
import type { Appointment, Specialist } from './appointments'
import { CLOSING_HOUR, OPENING_HOUR, isDayOff } from './schedule'

const DAY_MINUTES = (CLOSING_HOUR - OPENING_HOUR) * 60

export const isActive = ({ status }: Appointment) => status !== 'cancelled'

export function appointmentsIn(appointments: readonly Appointment[], { start, end }: Period) {
  const [from, to] = [start.format('YYYY-MM-DD'), end.format('YYYY-MM-DD')]
  return appointments.filter(({ date }) => date >= from && date < to)
}

export const minutesOf = ({ start, end }: Appointment) => toMinutes(end) - toMinutes(start)

/** Uzmanların çalışma süresinin yüzde kaçı dolu; `appointments` o döneme ait olmalı. */
export function occupancy(
  appointments: readonly Appointment[],
  specialists: readonly Specialist[],
  { start, end }: Period,
): number {
  const days = Array.from({ length: end.diff(start, 'day') }, (_, i) =>
    start.add(i, 'day').format('YYYY-MM-DD'),
  )
  const capacity =
    specialists.flatMap((specialist) => days.filter((date) => !isDayOff(specialist, date))).length *
    DAY_MINUTES
  const ids = new Set(specialists.map(({ id }) => id))
  const booked = appointments
    .filter((item) => isActive(item) && ids.has(item.specialistId))
    .reduce((sum, item) => sum + minutesOf(item), 0)
  return capacity ? (booked / capacity) * 100 : 0
}

export interface BusyCell {
  /** 0 pazartesi */
  weekday: number
  hour: number
  count: number
}

/** Haftanın günü ve saatine göre başlayan randevu sayısı. */
export function busyCells(appointments: readonly Appointment[]): BusyCell[] {
  const counts: Record<string, number> = {}
  for (const { date, start } of appointments.filter(isActive)) {
    const key = `${(dayjs(date).day() + 6) % 7}-${Number(start.slice(0, 2))}`
    counts[key] = (counts[key] ?? 0) + 1
  }
  return Array.from({ length: 7 }, (_, weekday) =>
    Array.from({ length: CLOSING_HOUR - OPENING_HOUR }, (_, i) => {
      const hour = OPENING_HOUR + i
      return { weekday, hour, count: counts[`${weekday}-${hour}`] ?? 0 }
    }),
  ).flat()
}
