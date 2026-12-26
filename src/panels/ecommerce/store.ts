import { createOrders } from './data/orders'
import type { Order, OrderStatus } from './orders'

/** Panelin ortak verisi: bütün sayfalar aynı siparişleri görür. Sayfa yenilenince başa döner. */
export const useEcommerceStore = defineStore('panel-ecommerce', () => {
  // shallow: binlerce kaydın derin izlenmesine gerek yok, güncellemeler yeni dizi yazar
  const orders = shallowRef<Order[]>(createOrders())

  function setStatus(no: number, status: OrderStatus): void {
    orders.value = orders.value.map((order) =>
      order.no === no
        ? { ...order, status, history: { ...order.history, [status]: new Date().toISOString() } }
        : order,
    )
  }

  return { orders, setStatus }
})
