import dayjs from 'dayjs'
import type { DateRange } from '@/lib/date-range'
import type { Granularity } from '@/types/api'
import { orderTotal, type Order } from './orders'

const MAX_DAILY_BUCKETS = 62
const BUCKET_KEYS: Record<Granularity, string> = {
  hour: 'YYYY-MM-DDTHH:00',
  day: 'YYYY-MM-DD',
  month: 'YYYY-MM-01',
}

/** Yarı açık zaman aralığı: `end` dahil değildir. */
export interface Period {
  start: dayjs.Dayjs
  end: dayjs.Dayjs
}

export const dayCount = ({ from, to }: DateRange) => dayjs(to).diff(from, 'day') + 1

/** Bitmemiş gün şu ana kadar sayılır; böylece önceki dönemle eşit süre karşılaştırılır. */
export function periodOf(range: DateRange, now = dayjs()): Period {
  const end = dayjs(range.to).add(1, 'day')
  return { start: dayjs(range.from), end: end.isAfter(now) ? now : end }
}

export const shiftPeriod = ({ start, end }: Period, days: number): Period => ({
  start: start.add(days, 'day'),
  end: end.add(days, 'day'),
})

export function ordersIn(orders: readonly Order[], { start, end }: Period): Order[] {
  const from = start.toISOString()
  const to = end.toISOString()
  return orders.filter(({ history }) => history.new >= from && history.new < to)
}

export const totalSales = (orders: readonly Order[]) =>
  orders.reduce((sum, order) => sum + orderTotal(order), 0)

export function granularityOf(days: number): Granularity {
  if (days === 1) return 'hour'
  return days <= MAX_DAILY_BUCKETS ? 'day' : 'month'
}

export function bucketsOf({ start, end }: Period, granularity: Granularity): string[] {
  const count = Math.max(
    0,
    end.subtract(1, 'ms').startOf(granularity).diff(start.startOf(granularity), granularity) + 1,
  )
  return Array.from({ length: count }, (_, i) =>
    start.startOf(granularity).add(i, granularity).format(BUCKET_KEYS[granularity]),
  )
}

/** Dilim başına değer. `shiftDays` önceki dönemi bugünün dilimlerine kaydırır. */
export function seriesOf(
  orders: readonly Order[],
  buckets: readonly string[],
  granularity: Granularity,
  valueOf: (order: Order) => number,
  shiftDays = 0,
): number[] {
  const sums: Record<string, number> = {}
  for (const order of orders) {
    const key = dayjs(order.history.new).add(shiftDays, 'day').format(BUCKET_KEYS[granularity])
    sums[key] = (sums[key] ?? 0) + valueOf(order)
  }
  return buckets.map((bucket) => sums[bucket] ?? 0)
}

export function sumBy<K extends string | number>(
  entries: readonly (readonly [K, number])[],
): { id: K; value: number }[] {
  const sums = new Map<K, number>()
  for (const [id, value] of entries) sums.set(id, (sums.get(id) ?? 0) + value)
  return [...sums].map(([id, value]) => ({ id, value })).sort((a, b) => b.value - a.value)
}

export function changePct(current: number, previous: number): number | undefined {
  return previous ? Math.round(((current - previous) / previous) * 1000) / 10 : undefined
}
