import type { Tone } from '@/lib/tones'

export const ORDER_STEPS = ['new', 'preparing', 'shipped', 'delivered'] as const
export type OrderStep = (typeof ORDER_STEPS)[number]
export type OrderStatus = OrderStep | 'cancelled'
export const ORDER_STATUSES: OrderStatus[] = [...ORDER_STEPS, 'cancelled']
export type PaymentMethod = 'card' | 'transfer' | 'cashOnDelivery'

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  /** Plaka kodu */
  province: number
  address: string
}

export interface OrderItem {
  productId: string
  quantity: number
  /** KDV dahil birim fiyat */
  price: number
}

export interface Order {
  no: number
  customer: Customer
  status: OrderStatus
  payment: PaymentMethod
  items: OrderItem[]
  shipping: number
  /** Her durumun gerçekleştiği an; `new` sipariş anıdır. */
  history: { new: string } & Partial<Record<OrderStatus, string>>
}

const VAT_RATE = 0.2

export const statusTone: Record<OrderStatus, Tone> = {
  new: 'info',
  preparing: 'warning',
  shipped: 'neutral',
  delivered: 'success',
  cancelled: 'danger',
}

export const itemCount = (order: Order) => order.items.reduce((sum, item) => sum + item.quantity, 0)
export const orderSubtotal = (order: Order) =>
  order.items.reduce((sum, item) => sum + item.quantity * item.price, 0)
export const orderTotal = (order: Order) => orderSubtotal(order) + order.shipping
/** Fiyatlar KDV dahildir; toplamın içindeki vergiyi ayırır. */
export const includedVat = (total: number) => total - total / (1 + VAT_RATE)

export const isCancellable = (order: Order) =>
  order.status === 'new' || order.status === 'preparing'

export function nextStep(status: OrderStatus): OrderStep | null {
  if (status === 'cancelled') return null
  return ORDER_STEPS[ORDER_STEPS.indexOf(status) + 1] ?? null
}
