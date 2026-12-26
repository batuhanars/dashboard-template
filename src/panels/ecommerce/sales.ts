import { sumByBucket, type Period } from '@/lib/period'
import type { Granularity } from '@/types/api'
import { orderTotal, type Order } from './orders'

export function ordersIn(orders: readonly Order[], { start, end }: Period): Order[] {
  const from = start.toISOString()
  const to = end.toISOString()
  return orders.filter(({ history }) => history.new >= from && history.new < to)
}

export const totalSales = (orders: readonly Order[]) =>
  orders.reduce((sum, order) => sum + orderTotal(order), 0)

/** Dilim başına değer; bkz. `sumByBucket`. */
export const seriesOf = (
  orders: readonly Order[],
  buckets: readonly string[],
  granularity: Granularity,
  valueOf: (order: Order) => number,
  shiftDays = 0,
) =>
  sumByBucket(
    orders.map((order) => [order.history.new, valueOf(order)] as const),
    buckets,
    granularity,
    shiftDays,
  )
