import { toast } from 'vue-sonner'
import { formatCurrency } from '@/lib/format'
import type { TableSummary } from '../floor'
import type { Payment } from '../orders'
import { useRestaurantStore } from '../store'

/** Masa işlemleri; hepsi bildirimden geri alınabilir. */
export function useTableActions() {
  const { t } = useI18n()
  const store = useRestaurantStore()

  function run(message: string, change: () => void) {
    const previous = store.orders
    change()
    toast.success(message, {
      action: { label: t('common.undo'), onClick: () => store.restore(previous) },
    })
  }

  const pay = ({ id, no, total }: TableSummary, payment: Payment) =>
    run(t('restaurant.toast.paid', { no, total: formatCurrency(total) }), () =>
      store.payTable(id, payment),
    )

  const move = (from: TableSummary, to: TableSummary) =>
    run(t('restaurant.toast.moved', { from: from.no, to: to.no }), () =>
      store.moveTable(from.id, to.id),
    )

  return { pay, move }
}
