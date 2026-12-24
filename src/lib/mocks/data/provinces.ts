export type ProvinceMetric = 'revenue' | 'customers' | 'orders'

export const PROVINCE_METRICS: ProvinceMetric[] = ['revenue', 'customers', 'orders']

// Plaka sırasıyla örnek büyüklükler; büyük şehirler öne çıksın diye nüfusa yakın seçildi
const WEIGHTS = [
  22, 6, 7.5, 5, 3.4, 58, 27, 1.7, 11.6, 12.7, 2.3, 2.8, 3.6, 3.2, 2.8, 32, 5.7, 2, 5.2, 10.6, 18,
  4.2, 6, 2.4, 7.5, 9.2, 22, 4.6, 1.5, 2.9, 15.5, 4.5, 19.4, 157, 45, 2.8, 3.9, 14.5, 3.8, 2.5, 21,
  23, 5.8, 7.4, 14.8, 11.2, 8.9, 10.7, 4, 3.2, 3.8, 7.8, 3.5, 11, 13.8, 3.5, 2.3, 6.5, 11.7, 6.1,
  8.2, 0.9, 22, 3.8, 11.3, 4.2, 5.9, 4.4, 0.9, 2.6, 2.8, 6.5, 5.7, 2.1, 0.9, 2.1, 3, 2.6, 1.6, 5.6,
  4.1,
]
const CUSTOMERS_PER_WEIGHT = 42
const ORDERS_PER_CUSTOMER = 1.7
const AVERAGE_BASKET = 640

/** Aynı il ve ölçü için hep aynı sapmayı verir (0,8 – 1,2). */
function variation(plate: number, salt: number): number {
  return 0.8 + (((plate * 37 + salt * 53) % 41) / 40) * 0.4
}

function buildValues(metric: ProvinceMetric): Record<number, number> {
  return Object.fromEntries(
    WEIGHTS.map((weight, i) => {
      const plate = i + 1
      const customers = Math.round(weight * CUSTOMERS_PER_WEIGHT * variation(plate, 1))
      const orders = Math.round(customers * ORDERS_PER_CUSTOMER * variation(plate, 2))
      const revenue = Math.round(orders * AVERAGE_BASKET * variation(plate, 3))
      return [plate, { customers, orders, revenue }[metric]]
    }),
  )
}

export const provinceValues: Record<ProvinceMetric, Record<number, number>> = {
  revenue: buildValues('revenue'),
  customers: buildValues('customers'),
  orders: buildValues('orders'),
}
