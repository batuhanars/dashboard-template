import dayjs from 'dayjs'
import type { Tone } from '@/lib/tones'
import { orderTotal, type Customer, type Order } from './orders'

export const CUSTOMER_SEGMENTS = ['loyal', 'regular', 'new', 'inactive'] as const
export type CustomerSegment = (typeof CUSTOMER_SEGMENTS)[number]

export interface CustomerSummary extends Customer {
  /** İptaller hariç, yeniden eskiye */
  orders: Order[]
  spent: number
  firstOrderAt: string
  lastOrderAt: string
  segment: CustomerSegment
}

const NEW_DAYS = 30
const INACTIVE_DAYS = 90
const LOYAL_ORDERS = 15

export const segmentTone: Record<CustomerSegment, Tone> = {
  loyal: 'success',
  regular: 'neutral',
  new: 'info',
  inactive: 'warning',
}

function segmentOf(count: number, first: string, last: string, now: dayjs.Dayjs): CustomerSegment {
  if (now.diff(first, 'day') < NEW_DAYS) return 'new'
  if (now.diff(last, 'day') >= INACTIVE_DAYS) return 'inactive'
  return count >= LOYAL_ORDERS ? 'loyal' : 'regular'
}

/** Müşteriler siparişlerden türer; en son alışveriş yapan başta. `orders` yeniden eskiye olmalı. */
export function summarizeCustomers(orders: readonly Order[], now = dayjs()): CustomerSummary[] {
  const byCustomer = new Map<string, Order[]>()
  for (const order of orders) {
    if (order.status === 'cancelled') continue
    const list = byCustomer.get(order.customer.id)
    if (list) list.push(order)
    else byCustomer.set(order.customer.id, [order])
  }
  return [...byCustomer.values()].flatMap((list) => {
    const [last, first] = [list[0], list.at(-1)]
    if (!last || !first) return []
    const [firstOrderAt, lastOrderAt] = [first.history.new, last.history.new]
    return {
      ...last.customer,
      orders: list,
      spent: list.reduce((sum, order) => sum + orderTotal(order), 0),
      firstOrderAt,
      lastOrderAt,
      segment: segmentOf(list.length, firstOrderAt, lastOrderAt, now),
    }
  })
}
