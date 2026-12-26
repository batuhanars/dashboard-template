import dayjs from 'dayjs'
import type { Tone } from '@/lib/tones'
import { isOpenDeal, type Company, type Deal } from './deals'
import { totalValue, winRate, wonOf } from './stats'

export const SEGMENTS = ['active', 'prospect', 'quiet'] as const
export type Segment = (typeof SEGMENTS)[number]

export type CompanyDraft = Omit<Company, 'id'>

export interface CustomerSummary extends Company {
  /** Açık olanlar önce, sonra yeniden eskiye */
  deals: Deal[]
  openCount: number
  openValue: number
  wonValue: number
  /** Sonuçlananların yüzde kaçı kazanıldı; sonuçlanan yoksa null */
  winRate: number | null
  lastWin: string | null
  segment: Segment
}

/** Bu kadar gündür satış ve açık fırsat yoksa şirket sessiz sayılır. */
const QUIET_DAYS = 60

export const segmentTone: Record<Segment, Tone> = {
  active: 'success',
  prospect: 'info',
  quiet: 'warning',
}

const dateOf = ({ closedAt, createdAt }: Deal) => closedAt ?? createdAt

function summarize(company: Company, list: readonly Deal[], today: string): CustomerSummary {
  const open = list.filter(isOpenDeal)
  const closed = list.filter((deal) => !isOpenDeal(deal))
  const won = wonOf(closed)
  const byDate = (a: Deal, b: Deal) => dateOf(b).localeCompare(dateOf(a))
  const lastWin = [...won].sort(byDate)[0]?.closedAt ?? null
  const isQuiet =
    list.length > 0 && !open.length && (!lastWin || dayjs(today).diff(lastWin, 'day') >= QUIET_DAYS)
  return {
    ...company,
    deals: [...[...open].sort(byDate), ...[...closed].sort(byDate)],
    openCount: open.length,
    openValue: totalValue(open),
    wonValue: totalValue(won),
    winRate: closed.length ? winRate(closed) : null,
    lastWin,
    segment: isQuiet ? 'quiet' : lastWin ? 'active' : 'prospect',
  }
}

/** Şirketlerin fırsatlarından türeyen özetleri. */
export const summarizeCustomers = (
  companies: readonly Company[],
  deals: readonly Deal[],
  today: string,
): CustomerSummary[] =>
  companies.map((company) =>
    summarize(
      company,
      deals.filter((deal) => deal.company.id === company.id),
      today,
    ),
  )
