import type { Component } from 'vue'
import dayjs from 'dayjs'
import { Bike, ShoppingBag, UtensilsCrossed } from 'lucide-vue-next'
import type { Tone } from '@/lib/tones'

export const CHANNELS = ['dineIn', 'takeaway', 'delivery'] as const
export type Channel = (typeof CHANNELS)[number]

export const BOARD_STATUSES = ['new', 'preparing', 'ready', 'served'] as const
export type BoardStatus = (typeof BOARD_STATUSES)[number]
export type OrderStatus = BoardStatus | 'cancelled'

export const PAYMENTS = ['card', 'cash'] as const
export type Payment = (typeof PAYMENTS)[number]

export interface OrderLine {
  itemId: string
  name: string
  quantity: number
  /** Siparişin verildiği andaki birim fiyat */
  price: number
  /** Mutfağa not */
  note: string
}

/** Zamanlar ISO tarih ve saattir. */
export interface Order {
  id: string
  /** Her gün 1'den başlar. */
  no: number
  channel: Channel
  /** Yalnızca masa siparişinde */
  tableId: string | null
  /** Gel al ve paket serviste */
  customer: string
  lines: OrderLine[]
  status: OrderStatus
  createdAt: string
  /** Mutfaktan çıkması beklenen süre, dakika */
  targetMinutes: number
  readyAt: string | null
  servedAt: string | null
  /** Masa hesabının kapandığı an; gel al ve paket baştan ödenir */
  paidAt: string | null
  payment: Payment | null
}

export type OrderDraft = Pick<Order, 'channel' | 'tableId' | 'customer' | 'lines'>

export interface Table {
  id: string
  no: number
  area: 'hall' | 'garden'
  seats: number
}

export const channelIcon: Record<Channel, Component> = {
  dineIn: UtensilsCrossed,
  takeaway: ShoppingBag,
  delivery: Bike,
}

export const statusDotClass: Record<BoardStatus, string> = {
  new: 'bg-chart-muted',
  preparing: 'bg-chart-1',
  ready: 'bg-chart-warning',
  served: 'bg-chart-success',
}

/** Karttaki düğmenin götürdüğü sonraki durum. */
export const nextStatus: Record<BoardStatus, BoardStatus | null> = {
  new: 'preparing',
  preparing: 'ready',
  ready: 'served',
  served: null,
}

/** Hazır sipariş bundan uzun beklerse soğur. */
const READY_LIMIT = 6
/** Sürenin bu kadarı geçince uyarı rengi başlar. */
const WARNING_RATIO = 0.75

export const orderTotal = ({ lines }: Pick<Order, 'lines'>): number =>
  lines.reduce((sum, { price, quantity }) => sum + price * quantity, 0)

export const isOpenOrder = ({ status }: Order): boolean =>
  status !== 'served' && status !== 'cancelled'

export const minutesBetween = (from: string, to: string | Date): number =>
  Math.max(0, dayjs(to).diff(from, 'minute'))

/** Kaç dakikadır beklediği ve ne kadar acil olduğu: hazır siparişte tezgâhtaki süre sayılır. */
export function orderTimer(order: Order, now: Date): { minutes: number; tone: Tone } {
  const isReady = order.status === 'ready' && order.readyAt
  const minutes = minutesBetween(isReady ? isReady : order.createdAt, now)
  const limit = isReady ? READY_LIMIT : order.targetMinutes
  if (minutes >= limit) return { minutes, tone: 'danger' }
  return { minutes, tone: minutes >= limit * WARNING_RATIO ? 'warning' : 'neutral' }
}

/** Durum değişince güncellenen alanlar; geri taşınan siparişin saatleri silinir. */
export function statusChanges(order: Order, status: OrderStatus, now: string): Partial<Order> {
  if (status === 'cancelled') return { status }
  const isReady = status === 'ready' || status === 'served'
  return {
    status,
    readyAt: isReady ? (order.readyAt ?? now) : null,
    servedAt: status === 'served' ? (order.servedAt ?? now) : null,
  }
}
