import dayjs from 'dayjs'
import { eventStart, toMinutes, toTime, type TimeSlot } from '@/lib/calendar'
import type { Appointment, Specialist } from './appointments'

export const OPENING_HOUR = 9
export const CLOSING_HOUR = 19
export const SLOT_MINUTES = 30

export type Conflict = 'past' | 'closed' | 'dayOff' | 'busy'

export const isDayOff = (specialist: Specialist, date: string) =>
  dayjs(date).day() === specialist.dayOff

export const endOf = (start: string, minutes: number) => toTime(toMinutes(start) + minutes)

const overlaps = (a: TimeSlot, b: TimeSlot) =>
  a.date === b.date && a.start < b.end && b.start < a.end

/** Uzmanın o saate randevu alamamasının nedeni; uygunsa null. İptaller yer tutmaz. */
export function conflictOf(
  slot: TimeSlot,
  specialist: Specialist,
  appointments: readonly Appointment[],
  { ignoreId, now = new Date() }: { ignoreId?: string; now?: Date } = {},
): Conflict | null {
  if (
    toMinutes(slot.start) < OPENING_HOUR * 60 ||
    toMinutes(slot.end) > CLOSING_HOUR * 60 ||
    slot.end <= slot.start
  )
    return 'closed'
  if (isDayOff(specialist, slot.date)) return 'dayOff'
  if (eventStart(slot) < now) return 'past'
  const busy = appointments.some(
    (item) =>
      item.id !== ignoreId &&
      item.specialistId === specialist.id &&
      item.status !== 'cancelled' &&
      overlaps(item, slot),
  )
  return busy ? 'busy' : null
}

/** Uzmanın o gün verilen süreye yeten boş başlangıç saatleri. */
export function freeStarts(
  date: string,
  minutes: number,
  specialist: Specialist,
  appointments: readonly Appointment[],
  options?: { ignoreId?: string; now?: Date },
): string[] {
  const sameDay = appointments.filter((item) => item.date === date)
  const count = ((CLOSING_HOUR - OPENING_HOUR) * 60) / SLOT_MINUTES
  return Array.from({ length: count }, (_, i) =>
    toTime(OPENING_HOUR * 60 + i * SLOT_MINUTES),
  ).filter(
    (start) =>
      !conflictOf({ date, start, end: endOf(start, minutes) }, specialist, sameDay, options),
  )
}

const SEARCH_DAYS = 14

/** Verilen günden başlayarak boş saati olan ilk uzman ve gün. */
export function firstOpening(
  from: string,
  specialists: readonly Specialist[],
  minutesOf: (specialist: Specialist) => number,
  appointments: readonly Appointment[],
  now: Date,
): { date: string; specialist: Specialist } | null {
  for (let day = 0; day < SEARCH_DAYS; day++) {
    const date = dayjs(from).add(day, 'day').format('YYYY-MM-DD')
    const specialist = specialists.find(
      (item) => freeStarts(date, minutesOf(item), item, appointments, { now }).length > 0,
    )
    if (specialist) return { date, specialist }
  }
  return null
}
