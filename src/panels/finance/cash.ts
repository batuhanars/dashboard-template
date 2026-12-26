import type { Expense } from './expenses'
import type { Invoice, InvoiceSummary } from './invoices'

/** Örnek verinin başladığı gündeki kasa, TL */
export const OPENING_BALANCE = 480_000

export type CashEntry = readonly [date: string, amount: number]

export const collections = (invoices: readonly Invoice[]): CashEntry[] =>
  invoices.flatMap(({ payments }) => payments.map(({ date, amount }) => [date, amount] as const))

export const outgoings = (expenses: readonly Expense[]): CashEntry[] =>
  expenses.flatMap(({ paidAt, amount }) => (paidAt ? [[paidAt, amount] as const] : []))

export const sumOf = (entries: readonly CashEntry[]) =>
  entries.reduce((sum, [, amount]) => sum + amount, 0)

/** O günün sonundaki kasa. */
export const balanceAt = (
  incoming: readonly CashEntry[],
  outgoing: readonly CashEntry[],
  date: string,
): number => {
  const until = (entries: readonly CashEntry[]) => sumOf(entries.filter(([day]) => day <= date))
  return OPENING_BALANCE + until(incoming) - until(outgoing)
}

/** Alacağın yaşı: vadesi gelmeyen, sonra gecikme süresine göre. */
export const AGING_BUCKETS = [
  { key: 'notDue', max: 0, tone: 'info' },
  { key: 'days30', max: 30, tone: 'warning' },
  { key: 'days60', max: 60, tone: 'danger' },
  { key: 'older', max: Infinity, tone: 'danger' },
] as const

export function agingOf(invoices: readonly InvoiceSummary[]) {
  const unpaid = invoices.filter(({ remaining }) => remaining)
  return AGING_BUCKETS.map((bucket, i) => {
    const min = AGING_BUCKETS[i - 1]?.max ?? -1
    const list = unpaid.filter(({ daysLate }) => daysLate > min && daysLate <= bucket.max)
    return {
      ...bucket,
      count: list.length,
      value: list.reduce((sum, { remaining }) => sum + remaining, 0),
    }
  })
}
