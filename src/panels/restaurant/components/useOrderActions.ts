import { toast } from 'vue-sonner'
import type { BoardStatus, Order } from '../orders'
import { useRestaurantStore } from '../store'
import { useOrderLabel } from './useOrderLabel'

/** Siparişin durum değişiklikleri; hepsi bildirimden geri alınabilir. */
export function useOrderActions() {
  const { t } = useI18n()
  const store = useRestaurantStore()
  const labelOf = useOrderLabel()

  function run(message: string, change: () => void) {
    const previous = store.orders
    change()
    toast.success(message, {
      action: { label: t('common.undo'), onClick: () => store.restore(previous) },
    })
  }

  function move(order: Order, status: BoardStatus, beforeId: string | null) {
    // Sütun içindeki sıralama bildirim gerektirmez
    if (order.status === status) return store.move(order.id, status, beforeId)
    run(t(`restaurant.toast.${status}`, { order: labelOf(order) }), () =>
      store.move(order.id, status, beforeId),
    )
  }

  const cancel = (order: Order) =>
    run(t('restaurant.toast.cancelled', { order: labelOf(order) }), () =>
      store.setStatus(order.id, 'cancelled'),
    )

  return { move, cancel }
}
