import dayjs from 'dayjs'
import type { Period } from '@/lib/period'
import { expectedValue, isOpenDeal, type Deal } from './deals'

export const totalValue = (deals: readonly Deal[]) =>
  deals.reduce((sum, { value }) => sum + value, 0)

/** Dönemde kapanan fırsatlar. */
export function closedIn(deals: readonly Deal[], { start, end }: Period): Deal[] {
  return deals.filter(
    ({ closedAt }) => closedAt && !start.isAfter(closedAt) && end.isAfter(closedAt),
  )
}

export const wonOf = (deals: readonly Deal[]) => deals.filter(({ stage }) => stage === 'won')

/** Kapananların yüzde kaçı satışa döndü. */
export const winRate = (closed: readonly Deal[]) =>
  closed.length ? (wonOf(closed).length / closed.length) * 100 : 0

/** O günün sonunda açık olan fırsatlar. */
export const openAt = (deals: readonly Deal[], date: string) =>
  deals.filter(({ createdAt, closedAt }) => createdAt <= date && (!closedAt || closedAt > date))

/** Açık fırsatların beklenen geliri, kapanması beklenen aya yazılır; geciken bu aya sayılır. */
export function forecastEntries(deals: readonly Deal[], today: string): [string, number][] {
  return deals
    .filter(isOpenDeal)
    .map((deal) => [deal.expectedClose < today ? today : deal.expectedClose, expectedValue(deal)])
}

export const daysSince = (date: string, today: string) => dayjs(today).diff(date, 'day')
