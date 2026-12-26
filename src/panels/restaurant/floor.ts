import type { Tone } from '@/lib/tones'
import { isOpenOrder, orderTotal, type Order, type Payment, type Table } from './orders'

export const TABLE_STATES = ['free', 'waiting', 'eating'] as const
/** `waiting`: mutfakta siparişi var, `eating`: bütün siparişleri masada. */
export type TableState = (typeof TABLE_STATES)[number]

export interface TableSummary extends Table {
  state: TableState
  /** Hesabı kapanmamış siparişler, geliş sırasıyla */
  orders: Order[]
  total: number
  /** İlk siparişin saati */
  since: string | null
}

/** Birlikte ödenen siparişler tek hesaptır. */
export interface Bill {
  id: string
  tableId: string
  paidAt: string
  payment: Payment
  total: number
}

export const tableTone: Record<TableState, Tone> = {
  free: 'neutral',
  waiting: 'warning',
  eating: 'info',
}

const sumTotals = (orders: readonly Order[]) =>
  orders.reduce((sum, order) => sum + orderTotal(order), 0)

export function summarizeTable(table: Table, allOrders: readonly Order[]): TableSummary {
  const orders = allOrders.filter(
    ({ tableId, paidAt, status }) => tableId === table.id && !paidAt && status !== 'cancelled',
  )
  const isWaiting = orders.some(isOpenOrder)
  return {
    ...table,
    orders,
    state: !orders.length ? 'free' : isWaiting ? 'waiting' : 'eating',
    total: sumTotals(orders),
    since: orders[0]?.createdAt ?? null,
  }
}

/** Kapanmış masa hesapları, yeniden eskiye. */
export function billsOf(orders: readonly Order[]): Bill[] {
  const groups = new Map<string, Order[]>()
  for (const order of orders) {
    if (!order.tableId || !order.paidAt) continue
    const key = `${order.tableId} ${order.paidAt}`
    groups.set(key, [...(groups.get(key) ?? []), order])
  }
  return [...groups]
    .flatMap(([id, items]) => {
      const [first] = items
      if (!first?.tableId || !first.paidAt || !first.payment) return []
      const { tableId, paidAt, payment } = first
      return [{ id, tableId, paidAt, payment, total: sumTotals(items) }]
    })
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt))
}
