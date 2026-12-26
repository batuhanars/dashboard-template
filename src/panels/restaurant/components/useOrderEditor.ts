import { toast } from 'vue-sonner'
import type { OrderDraft } from '../orders'
import { useRestaurantStore } from '../store'
import { useOrderActions } from './useOrderActions'
import { useOrderLabel } from './useOrderLabel'

const EMPTY: OrderDraft = { channel: 'dineIn', tableId: null, customer: '', lines: [] }

/** Sipariş panelinin durumu: yeni sipariş ya da açık siparişi düzenleme. */
export function useOrderEditor() {
  const { t } = useI18n()
  const store = useRestaurantStore()
  const labelOf = useOrderLabel()
  const actions = useOrderActions()

  const open = ref(false)
  const editingId = ref<string | null>(null)
  const draft = shallowRef<OrderDraft>(EMPTY)
  const editing = computed(() => (editingId.value ? store.find(editingId.value) : undefined))

  function create(initial: Partial<OrderDraft> = {}) {
    editingId.value = null
    draft.value = { ...EMPTY, ...initial }
    open.value = true
  }

  function edit(id: string) {
    const order = store.find(id)
    if (!order) return
    editingId.value = id
    draft.value = order
    open.value = true
  }

  function save(values: OrderDraft) {
    if (editingId.value) {
      store.update(editingId.value, values)
      toast.success(t('restaurant.toast.saved', { order: labelOf(values) }))
    } else {
      store.add(values)
      toast.success(t('restaurant.toast.added', { order: labelOf(values) }))
    }
    open.value = false
  }

  function cancelOrder() {
    if (editing.value) actions.cancel(editing.value)
    open.value = false
  }

  return { open, editing, draft, create, edit, save, cancelOrder }
}

export type OrderEditor = ReturnType<typeof useOrderEditor>
