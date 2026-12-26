import { toast } from 'vue-sonner'
import type { ExpenseDraft } from '../expenses'
import { useFinanceStore } from '../store'
import { useExpenseActions } from './useExpenseActions'

/** Gider ekleme ve düzenleme paneli. */
export function useExpenseEditor() {
  const { t } = useI18n()
  const store = useFinanceStore()
  const actions = useExpenseActions()

  const open = ref(false)
  const editingId = ref<string | null>(null)
  const emptyDraft = (supplierId: string | null): ExpenseDraft => ({
    title: '',
    category: 'office',
    supplierId,
    date: store.today,
    dueDate: store.today,
    amount: 0,
    paidAt: null,
  })
  const draft = shallowRef<ExpenseDraft>(emptyDraft(null))

  function create(supplierId: string | null = null) {
    editingId.value = null
    draft.value = emptyDraft(supplierId)
    open.value = true
  }

  function edit(id: string) {
    const expense = store.expenses.find((item) => item.id === id)
    if (!expense) return
    editingId.value = id
    draft.value = expense
    open.value = true
  }

  function save(values: ExpenseDraft) {
    if (editingId.value) store.updateExpenses([editingId.value], values)
    else store.addExpense(values)
    open.value = false
    toast.success(t('finance.toast.expenseSaved'))
  }

  function remove() {
    if (editingId.value) actions.remove(editingId.value)
    open.value = false
  }

  return { open, editingId, draft, create, edit, save, remove }
}

export type ExpenseEditor = ReturnType<typeof useExpenseEditor>
