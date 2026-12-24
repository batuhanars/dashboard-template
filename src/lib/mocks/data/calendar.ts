import dayjs from 'dayjs'
import type { CalendarEvent, EventCategory } from '@/lib/calendar'

type Seed = [key: string, category: EventCategory, dayOffset: number, start: string, end: string]

const SEEDS: Seed[] = [
  ['monthlyReport', 'task', -17, '10:00', '11:30'],
  ['customerVisit', 'meeting', -12, '14:00', '15:00'],
  ['invoice', 'reminder', -9, '09:00', '09:30'],
  ['designReview', 'meeting', -5, '11:00', '12:00'],
  ['stockCount', 'task', -3, '15:00', '17:00'],
  ['teamMeeting', 'meeting', 0, '09:30', '10:30'],
  ['proposal', 'task', 0, '10:00', '12:00'],
  ['callSupplier', 'reminder', 0, '14:00', '14:30'],
  ['demo', 'meeting', 0, '16:00', '17:00'],
  ['measurement', 'meeting', 1, '11:00', '12:30'],
  ['invoice', 'reminder', 2, '09:00', '09:30'],
  ['delivery', 'task', 2, '13:00', '15:00'],
  ['customerVisit', 'meeting', 4, '14:00', '15:00'],
  ['designReview', 'meeting', 6, '11:00', '12:00'],
  ['subscription', 'reminder', 8, '10:00', '10:30'],
  ['teamMeeting', 'meeting', 11, '09:30', '10:30'],
  ['monthlyReport', 'task', 15, '10:00', '11:30'],
]

const DEFAULT_REMINDER_MINUTES = 10

/** Örnek etkinlikler bugüne göre yerleşir; takvim ne zaman açılsa dolu görünür. */
export function buildCalendarEvents(now: Date): CalendarEvent[] {
  return SEEDS.map(([key, category, dayOffset, start, end], index) => ({
    id: `evt-${index + 1}`,
    title: '',
    titleKey: `uiKit.calendar.sample.${key}`,
    category,
    date: dayjs(now).add(dayOffset, 'day').format('YYYY-MM-DD'),
    start,
    end,
    reminder: category === 'task' ? null : DEFAULT_REMINDER_MINUTES,
    note: '',
  }))
}
