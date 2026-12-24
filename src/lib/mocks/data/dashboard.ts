import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'
import type {
  DashboardParams,
  DashboardSummary,
  Granularity,
  KpiMetric,
  Transaction,
} from '@/types/api'
import { seedTransactions } from './transactions'

interface Totals {
  revenue: number
  users: number
  orders: number
  visits: number
}

interface Period {
  start: Dayjs
  /** Hariç (exclusive) bitiş. */
  end: Dayjs
  previousStart: Dayjs
  granularity: Granularity
}

const METRIC_KEYS: KpiMetric['key'][] = ['revenue', 'users', 'orders', 'conversion']
const MAX_DAILY_BUCKETS = 62
const WEEKLY_BAR_COUNT = 8
const RECENT_TRANSACTION_COUNT = 8
const MAX_TRANSACTION_GAP_MINUTES = 5 * 60
const BUCKET_FORMAT = 'YYYY-MM-DDTHH:mm'

// Gün içi yoğunluk: gece düşük, öğlen ve akşam yüksek
const HOUR_WEIGHTS = [
  1, 1, 1, 1, 1, 2, 3, 5, 8, 11, 13, 14, 15, 14, 13, 12, 12, 13, 15, 17, 16, 12, 7, 3,
]
const HOUR_WEIGHT_TOTAL = HOUR_WEIGHTS.reduce((sum, weight) => sum + weight, 0)
const WEEKDAY_FACTORS = [0.78, 1.02, 1.06, 1.1, 1.08, 1.18, 0.92]

/** Aynı girdiye hep aynı 0–1 değeri verir; filtreler arasında gidip gelince veri zıplamaz. */
function noise(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

function addHours(totals: Totals, date: Dayjs, fromHour: number, toHour: number): Totals {
  const day = Math.floor(date.valueOf() / 86_400_000)
  const wave = 1 + 0.16 * Math.sin(day / 9) + 0.08 * Math.sin(day / 41)
  const growth = Math.max(1 + 0.12 * (date.year() - 2026 + date.month() / 12), 0.2)
  const dayBase = wave * growth * WEEKDAY_FACTORS[date.day()]

  return HOUR_WEIGHTS.slice(fromHour, toHour).reduce((sum, weight, i) => {
    const base = (dayBase * weight) / HOUR_WEIGHT_TOTAL
    const jitter = 0.75 + 0.5 * noise(day * 24 + fromHour + i)
    return {
      revenue: sum.revenue + 9400 * base * jitter * (0.8 + 0.4 * noise(day)),
      users: sum.users + 41 * base * (0.8 + 0.4 * noise(day + 7)),
      orders: sum.orders + 30 * base * jitter,
      visits: sum.visits + 930 * base * (0.85 + 0.3 * noise(day + 13)),
    }
  }, totals)
}

/** Başlamış saatler tam sayılır. */
function sumRange(start: Dayjs, end: Dayjs): Totals {
  let totals: Totals = { revenue: 0, users: 0, orders: 0, visits: 0 }
  for (let day = start.startOf('day'); day.isBefore(end); day = day.add(1, 'day')) {
    const fromHour = day.isBefore(start) ? start.hour() : 0
    const endsToday = end.isBefore(day.add(1, 'day'))
    const toHour = endsToday ? end.hour() + (end.minute() > 0 ? 1 : 0) : HOUR_WEIGHTS.length
    totals = addHours(totals, day, fromHour, toHour)
  }
  return totals
}

function metricValue(totals: Totals, key: KpiMetric['key']): number {
  if (key === 'conversion') {
    return totals.visits > 0 ? Number(((totals.orders / totals.visits) * 100).toFixed(2)) : 0
  }
  return Math.round(totals[key])
}

function startOfWeek(date: Dayjs): Dayjs {
  return date.startOf('day').subtract((date.day() + 6) % 7, 'day')
}

function earlier(a: Dayjs, b: Dayjs): Dayjs {
  return a.isBefore(b) ? a : b
}

function customPeriod(from: string, to: string): Period {
  const start = dayjs(from).startOf('day')
  const end = dayjs(to).startOf('day').add(1, 'day')
  const days = end.diff(start, 'day')
  const daily = days <= 1 ? 'hour' : 'day'
  return {
    start,
    end,
    previousStart: start.subtract(days, 'day'),
    granularity: days > MAX_DAILY_BUCKETS ? 'month' : daily,
  }
}

function resolvePeriod(params: DashboardParams, now: Dayjs): Period {
  if (params.range === 'custom' && params.from && params.to) {
    return customPeriod(params.from, params.to)
  }
  if (params.range === 'week') {
    const start = startOfWeek(now)
    return {
      start,
      end: start.add(7, 'day'),
      previousStart: start.subtract(7, 'day'),
      granularity: 'day',
    }
  }

  const units = { today: 'day', year: 'year' } as const
  const granularities = { day: 'hour', month: 'day', year: 'month' } as const
  const unit = params.range === 'today' || params.range === 'year' ? units[params.range] : 'month'
  const start = now.startOf(unit)
  return {
    start,
    end: start.add(1, unit),
    previousStart: start.subtract(1, unit),
    granularity: granularities[unit],
  }
}

/** Dönemi dilimlere böler; `until` sonrasında başlayan dilimler null döner. */
function sumBuckets(from: Dayjs, until: Dayjs, count: number, unit: Granularity) {
  return Array.from({ length: count }, (_, i) => {
    const start = from.add(i, unit)
    return start.isBefore(until) ? sumRange(start, earlier(from.add(i + 1, unit), until)) : null
  })
}

function bucketStarts({ start, end, granularity }: Period): Dayjs[] {
  const starts: Dayjs[] = []
  for (let i = 0; start.add(i, granularity).isBefore(end); i++) {
    starts.push(start.add(i, granularity))
  }
  return starts
}

function buildTransactions(start: Dayjs, end: Dayjs): Transaction[] {
  const minutes = end.diff(start, 'minute')
  if (minutes <= 0) return []
  const gap = Math.min(minutes / (RECENT_TRANSACTION_COUNT + 1), MAX_TRANSACTION_GAP_MINUTES)
  const offset = end.diff(start, 'day') % seedTransactions.length

  return Array.from({ length: RECENT_TRANSACTION_COUNT }, (_, i) => ({
    ...seedTransactions[(offset + i) % seedTransactions.length],
    createdAt: end.subtract(gap * (i + 0.5), 'minute').toISOString(),
  }))
}

function buildWeeklyRevenue(end: Dayjs) {
  const currentWeek = startOfWeek(end)
  return Array.from({ length: WEEKLY_BAR_COUNT }, (_, i) => {
    const start = currentWeek.subtract(7 * (WEEKLY_BAR_COUNT - i), 'day')
    return {
      date: start.format('YYYY-MM-DD'),
      value: Math.round(sumRange(start, start.add(7, 'day')).revenue),
    }
  })
}

function buildMetrics(totals: Totals, previousTotals: Totals): KpiMetric[] {
  return METRIC_KEYS.map((key) => {
    const value = metricValue(totals, key)
    const before = metricValue(previousTotals, key)
    const deltaPct = before > 0 ? Number((((value - before) / before) * 100).toFixed(1)) : 0
    return { key, value, deltaPct }
  })
}

export function buildDashboardSummary(params: DashboardParams, now = dayjs()): DashboardSummary {
  const period = resolvePeriod(params, now)
  const { start, end, previousStart, granularity } = period
  const elapsedEnd = earlier(end, now)
  // Devam eden dönem, önceki dönemin aynı uzunluktaki kısmıyla karşılaştırılır
  const elapsedMinutes = Math.max(elapsedEnd.diff(start, 'minute'), 0)
  const previousElapsedEnd = earlier(previousStart.add(elapsedMinutes, 'minute'), start)

  const starts = bucketStarts(period)
  const current = sumBuckets(start, elapsedEnd, starts.length, granularity)
  const previous = sumBuckets(previousStart, start, starts.length, granularity)

  const totals = sumRange(start, elapsedEnd)
  const orders = metricValue(totals, 'orders')
  const pending = Math.round(orders * 0.14)
  const failed = Math.round(orders * 0.06)

  return {
    granularity,
    buckets: starts.map((bucket) => bucket.format(BUCKET_FORMAT)),
    metrics: buildMetrics(totals, sumRange(previousStart, previousElapsedEnd)),
    series: METRIC_KEYS.map((key) => ({
      key,
      current: current.map((bucket) => bucket && metricValue(bucket, key)),
      previous: previous.map((bucket) => bucket && metricValue(bucket, key)),
    })),
    weeklyRevenue: buildWeeklyRevenue(elapsedEnd),
    transactionCounts: { completed: orders - pending - failed, pending, failed },
    recentTransactions: buildTransactions(start, elapsedEnd),
  }
}
