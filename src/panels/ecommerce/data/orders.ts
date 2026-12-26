import dayjs from 'dayjs'
import { createRandom, type Random } from '@/lib/mocks/random'
import type { Customer, Order, OrderStatus, PaymentMethod } from '../orders'
import { ORDER_STEPS } from '../orders'
import { createCustomers } from './customers'
import { productPrices } from './products'

const SEED = 20
const HISTORY_DAYS = 400
const CUSTOMER_COUNT = 280
const FIRST_ORDER_NO = 10001
const CANCEL_RATE = 0.05
const FREE_SHIPPING_FROM = 1500
const SHIPPING_FEE = 79
const DAY_MINUTES = 24 * 60

const PAYMENTS: PaymentMethod[] = ['card', 'card', 'card', 'card', 'transfer', 'cashOnDelivery']
/** Çok satan ürün listede daha sık geçer. */
// prettier-ignore
const POPULAR = [
  'headphones', 'headphones', 'headphones', 'mouse', 'mouse', 'mouse', 'charger', 'charger',
  'charger', 'keyboard', 'keyboard', 'speaker', 'speaker', 'hub', 'hub', 'webcam', 'backpack',
  'backpack', 'lamp', 'monitor', 'ssd', 'ssd', 'microphone', 'stand',
]

function createItems(random: Random): Order['items'] {
  const ids = new Set(
    Array.from({ length: random.pick([1, 1, 1, 2, 2, 3]) }, () => random.pick(POPULAR)),
  )
  return [...ids].map((productId) => ({
    productId,
    quantity: random.pick([1, 1, 1, 1, 2, 3]),
    price: productPrices[productId] ?? 0,
  }))
}

/** Sipariş anından bugüne kadar gerçekleşmiş adımlar; son gerçekleşen adım durumudur. */
function createProgress(
  createdAt: dayjs.Dayjs,
  now: dayjs.Dayjs,
  random: Random,
): Pick<Order, 'status' | 'history'> {
  const hours = [0, random.int(2, 18), random.int(20, 40), random.int(50, 100)]
  const steps = ORDER_STEPS.map((step, i) => [step, createdAt.add(hours[i] ?? 0, 'hour')] as const)
  const cancelledAt = createdAt.add(random.int(1, 12), 'hour')
  const isCancelled = random.next() < CANCEL_RATE && !cancelledAt.isAfter(now)
  const until = isCancelled ? cancelledAt : now

  const reached: (readonly [OrderStatus, dayjs.Dayjs])[] = [
    ...steps.filter(([, at]) => !at.isAfter(until)),
    ...(isCancelled ? [['cancelled', cancelledAt] as const] : []),
  ]
  return {
    status: reached.at(-1)?.[0] ?? 'new',
    history: {
      new: createdAt.toISOString(),
      ...Object.fromEntries(reached.map(([status, at]) => [status, at.toISOString()])),
    },
  }
}

function createOrder(
  createdAt: dayjs.Dayjs,
  now: dayjs.Dayjs,
  customers: Customer[],
  random: Random,
) {
  const items = createItems(random)
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0)
  // Üs, bazı müşterileri sık alışveriş yapan kılar
  const customer = customers[Math.floor(random.next() ** 1.7 * customers.length)] as Customer
  return {
    customer,
    items,
    payment: random.pick(PAYMENTS),
    shipping: subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE,
    ...createProgress(createdAt, now, random),
  }
}

/** Son 13 ayın siparişleri, yeniden eskiye. Tarihler sayfanın açıldığı güne göre hesaplanır. */
export function createOrders(now = dayjs()): Order[] {
  const random = createRandom(SEED)
  const customers = createCustomers(CUSTOMER_COUNT, random)
  const today = now.startOf('day')
  const minutesToday = now.diff(today, 'minute')

  const orders = Array.from({ length: HISTORY_DAYS }, (_, i) => HISTORY_DAYS - 1 - i).flatMap(
    (daysAgo) => {
      const growth = 1 - daysAgo / (HISTORY_DAYS * 1.6)
      const count = Math.max(1, Math.round(random.int(4, 11) * growth))
      return Array.from({ length: count }, () => {
        const limit = daysAgo ? DAY_MINUTES : minutesToday
        // İki sayının ortalaması siparişleri gün ortasına toplar
        const minute = Math.floor(((random.next() + random.next()) / 2) * limit)
        return createOrder(
          today.subtract(daysAgo, 'day').add(minute, 'minute'),
          now,
          customers,
          random,
        )
      })
    },
  )
  return orders
    .sort((a, b) => a.history.new.localeCompare(b.history.new))
    .map((order, i) => ({ no: FIRST_ORDER_NO + i, ...order }))
    .reverse()
}
