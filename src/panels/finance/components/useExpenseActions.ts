import { toast } from 'vue-sonner'
import type { Expense } from '../expenses'
import { useFinanceStore } from '../store'

/** Gider değişiklikleri; hepsi bildirimden geri alınabilir. */
export function useExpenseActions() {
  const { t } = useI18n()
  const store = useFinanceStore()

  function run(message: string, change: () => void) {
    const previous = store.expenses
    change()
    toast.success(message, {
      action: { label: t('common.undo'), onClick: () => store.restoreExpenses(previous) },
    })
  }

  function pay(items: readonly Pick<Expense, 'id' | 'title'>[]) {
    const [first] = items
    if (!first) return
    const message =
      items.length === 1
        ? t('finance.toast.expensePaid', { title: first.title })
        : t('finance.toast.expensesPaid', { count: items.length })
    run(message, () =>
      store.updateExpenses(
        items.map(({ id }) => id),
        { paidAt: store.today },
      ),
    )
  }

  const remove = (id: string) =>
    run(t('finance.toast.expenseRemoved'), () => store.removeExpense(id))

  return { pay, remove }
}
