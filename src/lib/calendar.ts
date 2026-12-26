import type { Component } from 'vue'
import dayjs from 'dayjs'
import type { Tone } from '@/lib/tones'

export type CalendarView = 'month' | 'week' | 'day'
export type EventCategory = 'meeting' | 'task' | 'reminder'

export interface TimeSlot {
  /** YYYY-MM-DD, yerel gün. */
  date: string
  /** HH:mm */
  start: string
  end: string
}

/** Takvim bileşenlerinin çizdiği kayıt; sayfa kendi verisini buna çevirir. */
export interface CalendarItem extends TimeSlot {
  id: string
  title: string
  /** Saatin yanına yazılan kısa bilgi. */
  detail?: string
  /** Türü ya da durumu; ekran okuyucuya ve ipucuna yazılır. */
  kind: string
  tone: Tone
  icon: Component
  /** Gün görünümü şeritlere bölünmüşse kaydın şeridi. */
  lane?: string
  /** Sürüklenemez. */
  locked?: boolean
}
export type ItemsByDay = Record<string, CalendarItem[]>

/** Gün görünümünün sütunu: kişi, oda, cihaz gibi. */
export interface CalendarLane {
  id: string
  name: string
  hint?: string
}

export interface CalendarEvent extends TimeSlot {
  id: string
  title: string
  /** Örnek kayıtların çevrilebilir başlığı; kullanıcı kaydettiğinde düşer. */
  titleKey?: string
  category: EventCategory
  /** Başlangıçtan kaç dakika önce hatırlatılacağı; null ise hatırlatma yok. */
  reminder: number | null
  note: string
}

export type EventDraft = Omit<CalendarEvent, 'id' | 'titleKey'>

export interface PositionedItem<T extends TimeSlot> {
  item: T
  startMinute: number
  endMinute: number
  column: number
  columnCount: number
}

export const CALENDAR_VIEWS: CalendarView[] = ['month', 'week', 'day']
export const EVENT_CATEGORIES: EventCategory[] = ['meeting', 'task', 'reminder']
export const DAY_MINUTES = 24 * 60
export const LAST_MINUTE = DAY_MINUTES - 1

const DATE_KEY = 'YYYY-MM-DD'
const DAYS_IN_WEEK = 7
/** Kısa etkinlikler de ızgarada okunur yükseklikte çizilir; çakışma buna göre hesaplanır. */
export const MIN_BLOCK_MINUTES = 30

export function toDateKey(date: Date): string {
  return dayjs(date).format(DATE_KEY)
}

export function fromDateKey(key: string): Date {
  return dayjs(key).toDate()
}

export function toMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function toTime(minutes: number): string {
  const safe = Math.min(Math.max(Math.round(minutes), 0), LAST_MINUTE)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(Math.floor(safe / 60))}:${pad(safe % 60)}`
}

/** Hafta pazartesi başlar. */
function startOfWeek(key: string) {
  const day = dayjs(key)
  return day.subtract((day.day() + 6) % DAYS_IN_WEEK, 'day')
}

/** Görünümde çizilecek günler; ay görünümü haftaları tamamlamak için komşu günleri de içerir. */
export function visibleDays(anchor: string, view: CalendarView): string[] {
  if (view === 'day') return [anchor]
  const isMonth = view === 'month'
  const first = startOfWeek(isMonth ? dayjs(anchor).startOf('month').format(DATE_KEY) : anchor)
  const lastDay = isMonth ? dayjs(anchor).endOf('month').startOf('day') : first.add(6, 'day')
  const weeks = Math.ceil((lastDay.diff(first, 'day') + 1) / DAYS_IN_WEEK)
  return Array.from({ length: weeks * DAYS_IN_WEEK }, (_, i) =>
    first.add(i, 'day').format(DATE_KEY),
  )
}

export function shiftAnchor(anchor: string, view: CalendarView, direction: 1 | -1): string {
  return dayjs(anchor).add(direction, view).format(DATE_KEY)
}

export function eventStart(event: Pick<TimeSlot, 'date' | 'start'>): Date {
  return dayjs(`${event.date}T${event.start}`).toDate()
}

export function eventEnd(event: TimeSlot): Date {
  return dayjs(`${event.date}T${event.end}`).toDate()
}

export function compareEvents(a: TimeSlot, b: TimeSlot): number {
  return `${a.date}${a.start}${a.end}`.localeCompare(`${b.date}${b.start}${b.end}`)
}

/** Taşınan etkinliğin süresi korunur; gün sonunu aşarsa başlangıç geri çekilir. */
export function moveTo<T extends TimeSlot>(event: T, date: string, startMinute?: number): T {
  if (startMinute === undefined) return { ...event, date }
  const duration = toMinutes(event.end) - toMinutes(event.start)
  const start = Math.min(Math.max(startMinute, 0), LAST_MINUTE - duration)
  return { ...event, date, start: toTime(start), end: toTime(start + duration) }
}

/** Kayıtları günlere ayırır; her günün kayıtları saat sırasındadır. */
export function groupByDay<T extends TimeSlot>(items: readonly T[]): Record<string, T[]> {
  const days: Record<string, T[]> = {}
  for (const item of [...items].sort(compareEvents)) (days[item.date] ??= []).push(item)
  return days
}

/** Aynı saate denk gelen etkinlikleri yan yana sütunlara yerleştirir. */
export function layoutDay<T extends TimeSlot>(items: readonly T[]): PositionedItem<T>[] {
  const blocks = [...items].sort(compareEvents).map((item) => {
    const startMinute = toMinutes(item.start)
    return {
      item,
      startMinute,
      endMinute: Math.max(toMinutes(item.end), startMinute + MIN_BLOCK_MINUTES),
    }
  })

  return groupOverlapping(blocks).flatMap((group) => {
    const columnEnds: number[] = []
    const placed = group.map((block) => {
      const free = columnEnds.findIndex((end) => end <= block.startMinute)
      const column = free === -1 ? columnEnds.length : free
      columnEnds[column] = block.endMinute
      return { ...block, column }
    })
    return placed.map((block) => ({ ...block, columnCount: columnEnds.length }))
  })
}

function groupOverlapping<T extends { startMinute: number; endMinute: number }>(
  blocks: T[],
): T[][] {
  const groups: T[][] = []
  let groupEnd = -1
  for (const block of blocks) {
    if (block.startMinute >= groupEnd) groups.push([])
    groups.at(-1)?.push(block)
    groupEnd = Math.max(groupEnd, block.endMinute)
  }
  return groups
}
