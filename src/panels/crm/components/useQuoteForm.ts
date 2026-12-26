import type { Product } from '../deals'
import type { QuoteDraft } from '../quotes'
import { useCrmStore } from '../store'

/** Teklif formu; kalemleri ve indirimi `useDocumentLines` yönetir. */
export function useQuoteForm(initial: QuoteDraft, onSave: (draft: QuoteDraft) => void) {
  const store = useCrmStore()
  const items = useDocumentLines<Product>(initial, 'license')
  const dealId = ref<string | null>(initial.dealId || null)
  const validUntil = ref<string | null>(initial.validUntil)
  const note = ref(initial.note)
  const submitted = ref(false)

  // Fiyat yazılmadıysa ilk satır, seçilen fırsatın ürünü ve tutarıyla dolar
  watch(
    dealId,
    (id) => {
      const deal = id ? store.find(id) : undefined
      if (deal) items.prefill({ product: deal.product, unitPrice: deal.value })
    },
    { immediate: true },
  )

  function submit() {
    submitted.value = true
    if (!items.validate() || !dealId.value || !validUntil.value) return
    onSave({
      ...items.values.value,
      dealId: dealId.value,
      validUntil: validUntil.value,
      note: note.value.trim(),
    })
  }

  return {
    items,
    dealId,
    validUntil,
    note,
    dealMissing: computed(() => submitted.value && !dealId.value),
    submit,
  }
}
