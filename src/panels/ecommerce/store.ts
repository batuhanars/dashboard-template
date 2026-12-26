import { summarizeCustomers } from './customers'
import { createOrders } from './data/orders'
import { createProducts } from './data/products'
import type { Order, OrderStatus } from './orders'
import type { Product, ProductDraft } from './products'

/** Panelin ortak verisi: bütün sayfalar aynı kayıtları görür. Sayfa yenilenince başa döner. */
export const useEcommerceStore = defineStore('panel-ecommerce', () => {
  // shallow: binlerce kaydın derin izlenmesine gerek yok, güncellemeler yeni dizi yazar
  const orders = shallowRef<Order[]>(createOrders())
  const products = shallowRef<Product[]>(createProducts())
  const customers = computed(() => summarizeCustomers(orders.value))

  function setStatus(no: number, status: OrderStatus): void {
    orders.value = orders.value.map((order) =>
      order.no === no
        ? { ...order, status, history: { ...order.history, [status]: new Date().toISOString() } }
        : order,
    )
  }

  function addProduct(draft: ProductDraft): void {
    const lastSku = Math.max(...products.value.map(({ sku }) => Number(sku.split('-')[1])))
    products.value = [
      { ...draft, id: crypto.randomUUID(), sku: `SKU-${lastSku + 1}` },
      ...products.value,
    ]
  }

  function updateProduct(id: string, changes: Partial<Product>): void {
    products.value = products.value.map((product) =>
      product.id === id ? { ...product, ...changes } : product,
    )
  }

  return { orders, products, customers, setStatus, addProduct, updateProduct }
})
