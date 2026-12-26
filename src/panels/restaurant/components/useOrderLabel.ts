import type { Order } from '../orders'
import { useRestaurantStore } from '../store'

/** Siparişin kısa adı: masa siparişinde "Masa 4", diğerlerinde müşterinin adı. */
export function useOrderLabel() {
  const { t } = useI18n()
  const store = useRestaurantStore()
  return ({ tableId, customer }: Pick<Order, 'tableId' | 'customer'>): string =>
    tableId ? t('restaurant.tableNo', { no: store.tableNo(tableId) }) : customer
}
