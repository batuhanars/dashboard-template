import type { DateRange } from '@/lib/date-range'
import type { Granularity } from '@/types/api'
import { STEPS, type Page, type Session, type Step } from './sessions'

const share = (part: number, total: number) => (total ? (part / total) * 100 : 0)
const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0)

export function summarize(sessions: readonly Session[]) {
  const count = sessions.length
  const engaged = sessions.filter(({ pages }) => pages.length > 1).length
  return {
    sessions: count,
    visitors: new Set(sessions.map(({ visitorId }) => visitorId)).size,
    views: sessions.reduce((total, { pages }) => total + pages.length, 0),
    /** Oturum başına saniye */
    duration: count ? sessions.reduce((total, { seconds }) => total + sum(seconds), 0) / count : 0,
    /** Birden çok sayfa gezenlerin yüzdesi */
    engagedRate: share(engaged, count),
  }
}

/** Aynı anahtarı verenleri sayar, çoktan aza sıralar. */
export function countBy<T, K extends string | number>(
  items: readonly T[],
  keyOf: (item: T) => K,
): { id: K; value: number }[] {
  const counts = new Map<K, number>()
  for (const item of items) {
    const key = keyOf(item)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts].map(([id, value]) => ({ id, value })).sort((a, b) => b.value - a.value)
}

/** Oturumun `bucketsOf` ile aynı biçimdeki dilimi */
function bucketOf({ day, hour }: Session, granularity: Granularity): string {
  if (granularity === 'day') return day
  if (granularity === 'month') return `${day.slice(0, 7)}-01`
  return `${day}T${String(hour).padStart(2, '0')}:00`
}

export function groupByBucket(
  sessions: readonly Session[],
  buckets: readonly string[],
  granularity: Granularity,
): Session[][] {
  const groups = new Map<string, Session[]>(buckets.map((bucket) => [bucket, []]))
  for (const session of sessions) groups.get(bucketOf(session, granularity))?.push(session)
  return [...groups.values()]
}

export interface PageRow extends Page {
  views: number
  /** Sayfayı gören oturum sayısı */
  sessions: number
  /** Ortalama saniye */
  time: number
  /** Ziyaretin burada bitme yüzdesi */
  exitRate: number
}

export function pageRows(sessions: readonly Session[], pages: readonly Page[]): PageRow[] {
  const totals = new Map(
    pages.map(({ id }) => [id, { views: 0, sessions: 0, seconds: 0, exits: 0 }]),
  )
  for (const session of sessions) {
    session.pages.forEach((id, i) => {
      const total = totals.get(id)
      if (!total) return
      total.views++
      total.seconds += session.seconds[i] ?? 0
      if (session.pages.indexOf(id) === i) total.sessions++
      if (i === session.pages.length - 1) total.exits++
    })
  }
  return pages.map((page) => {
    const total = totals.get(page.id) ?? { views: 0, sessions: 0, seconds: 0, exits: 0 }
    return {
      ...page,
      views: total.views,
      sessions: total.sessions,
      time: total.views ? total.seconds / total.views : 0,
      exitRate: share(total.exits, total.views),
    }
  })
}

/** Sayfadan önce ve sonra ne yapıldığı; `null` siteye giriş ya da çıkıştır. */
export function flowOf(sessions: readonly Session[], pageId: string, direction: 1 | -1) {
  const counts = new Map<string | null, number>()
  for (const { pages } of sessions) {
    pages.forEach((id, i) => {
      if (id !== pageId) return
      const other = pages[i + direction] ?? null
      counts.set(other, (counts.get(other) ?? 0) + 1)
    })
  }
  return [...counts].map(([id, value]) => ({ id, value })).sort((a, b) => b.value - a.value)
}

export type StepOf = (pageId: string) => Step

/** Oturumun ulaştığı en ileri basamağın sırası */
export const depthOf = ({ pages }: Session, stepOf: StepOf): number =>
  Math.max(0, ...pages.map((id) => STEPS.indexOf(stepOf(id))))

export function funnelOf(sessions: readonly Session[], stepOf: StepOf) {
  const depths = sessions.map((session) => depthOf(session, stepOf))
  const counts = STEPS.map((_, i) => depths.filter((depth) => depth >= i).length)
  return STEPS.map((step, i) => {
    const count = counts[i] ?? 0
    const next = counts[i + 1]
    return {
      step,
      count,
      /** Bütün ziyaretlere oranı */
      share: share(count, counts[0] ?? 0),
      /** Sonraki basamağa geçmeyenler; son basamakta yoktur */
      lost: next === undefined ? null : count - next,
      lostShare: next === undefined ? null : share(count - next, count),
    }
  })
}

export const conversionRate = (sessions: readonly Session[], stepOf: StepOf): number =>
  share(
    sessions.filter(({ pages }) => pages.some((id) => stepOf(id) === 'purchase')).length,
    sessions.length,
  )

/** Pazartesiden pazara 7 satır, 24 saat */
export function hourGrid(sessions: readonly Session[], weekdayOf: (day: string) => number) {
  const weekdays = new Map<string, number>()
  const grid = Array.from({ length: 7 }, () => Array<number>(24).fill(0))
  for (const { day, hour } of sessions) {
    const weekday = weekdays.get(day) ?? weekdayOf(day)
    weekdays.set(day, weekday)
    const row = grid[weekday]
    if (row) row[hour] = (row[hour] ?? 0) + 1
  }
  return grid
}

export const inRange = ({ day }: Session, { from, to }: DateRange): boolean =>
  day >= from && day <= to
