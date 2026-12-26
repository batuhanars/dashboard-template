import type { MenuItem } from '../menu'
import type { Channel, OrderDraft, OrderLine } from '../orders'
import { orderTotal } from '../orders'

export function useOrderForm(initial: OrderDraft, onSave: (draft: OrderDraft) => void) {
  const { t } = useI18n()

  const channel = ref<Channel>(initial.channel)
  const tableId = ref<string | null>(initial.tableId)
  const customer = ref(initial.customer)
  const lines = ref<OrderLine[]>(initial.lines.map((line) => ({ ...line })))
  const submitted = ref(false)

  const quantityOf = (itemId: string) =>
    lines.value.find((line) => line.itemId === itemId)?.quantity ?? 0

  /** Adedi değiştirir; sıfıra inen satır fişten çıkar. */
  function changeQuantity(itemId: string, step: 1 | -1) {
    lines.value = lines.value
      .map((line) => (line.itemId === itemId ? { ...line, quantity: line.quantity + step } : line))
      .filter(({ quantity }) => quantity > 0)
  }

  function addItem({ id, name, price }: MenuItem) {
    if (quantityOf(id)) return changeQuantity(id, 1)
    lines.value = [...lines.value, { itemId: id, name, price, quantity: 1, note: '' }]
  }

  const isDineIn = computed(() => channel.value === 'dineIn')
  const errors = computed(() => {
    const required = (isMissing: boolean) =>
      submitted.value && isMissing ? t('validation.required') : ''
    return {
      table: required(isDineIn.value && !tableId.value),
      customer: required(!isDineIn.value && !customer.value.trim()),
      lines: submitted.value && !lines.value.length ? t('restaurant.order.noLines') : '',
    }
  })

  function submit() {
    submitted.value = true
    if (Object.values(errors.value).some(Boolean)) return
    onSave({
      channel: channel.value,
      tableId: isDineIn.value ? tableId.value : null,
      customer: isDineIn.value ? '' : customer.value.trim(),
      lines: lines.value.map((line) => ({ ...line, note: line.note.trim() })),
    })
  }

  return {
    channel,
    tableId,
    customer,
    lines,
    isDineIn,
    errors,
    total: computed(() => orderTotal({ lines: lines.value })),
    quantityOf,
    changeQuantity,
    addItem,
    submit,
  }
}
