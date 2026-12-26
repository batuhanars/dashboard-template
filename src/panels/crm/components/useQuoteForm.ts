import { decimalText, parseDecimal } from '@/lib/decimal'
import type { Product } from '../deals'
import type { QuoteDraft } from '../quotes'
import { useCrmStore } from '../store'

interface LineFields {
  key: number
  product: Product
  description: string
  quantity: string
  unitPrice: string
}

/** Teklif formu: satırlar metin olarak tutulur, geçerli olanlar toplama katılır. */
export function useQuoteForm(initial: QuoteDraft, onSave: (draft: QuoteDraft) => void) {
  const store = useCrmStore()
  let lastKey = 0
  const createLine = (values: Partial<LineFields> = {}): LineFields => ({
    product: 'license',
    description: '',
    quantity: '1',
    unitPrice: '',
    ...values,
    key: (lastKey += 1),
  })

  const dealId = ref<string | null>(initial.dealId || null)
  const validUntil = ref<string | null>(initial.validUntil)
  const discount = ref(initial.discount ? decimalText(initial.discount) : '')
  const note = ref(initial.note)
  const lines = ref<LineFields[]>(
    initial.lines.length
      ? initial.lines.map(({ quantity, unitPrice, ...line }) =>
          createLine({
            ...line,
            quantity: decimalText(quantity),
            unitPrice: decimalText(unitPrice),
          }),
        )
      : [createLine()],
  )

  // Fiyat yazılmadıysa ilk satır, seçilen fırsatın ürünü ve tutarıyla dolar
  function fillFromDeal(id: string | null) {
    const deal = id ? store.find(id) : undefined
    if (!deal || lines.value.some(({ unitPrice }) => unitPrice)) return
    lines.value = [createLine({ product: deal.product, unitPrice: decimalText(deal.value) })]
  }
  watch(dealId, fillFromDeal, { immediate: true })

  const parsed = computed(() =>
    lines.value.map(({ product, description, quantity, unitPrice }) => ({
      product,
      description: description.trim(),
      quantity: parseDecimal(quantity) ?? 0,
      unitPrice: parseDecimal(unitPrice) ?? 0,
    })),
  )
  const rate = computed(() => (discount.value.trim() ? parseDecimal(discount.value) : 0))
  const isRateValid = computed(() => rate.value !== null && rate.value < 100)
  /** Yazılırken de doğru kalan özet. */
  const preview = computed(() => ({
    lines: parsed.value,
    discount: isRateValid.value ? (rate.value ?? 0) : 0,
  }))

  const submitted = ref(false)
  const errors = computed(() => ({
    deal: submitted.value && !dealId.value,
    discount: submitted.value && !isRateValid.value,
    lines: parsed.value.map(({ quantity, unitPrice }) => ({
      quantity: submitted.value && !quantity,
      unitPrice: submitted.value && !unitPrice,
    })),
  }))
  const hasLineError = computed(() =>
    errors.value.lines.some(({ quantity, unitPrice }) => quantity || unitPrice),
  )

  const addLine = () => (lines.value = [...lines.value, createLine()])
  const removeLine = (key: number) => (lines.value = lines.value.filter((line) => line.key !== key))

  function submit() {
    submitted.value = true
    const { deal, discount: badRate } = errors.value
    if (deal || badRate || hasLineError.value || !dealId.value || !validUntil.value) return
    onSave({
      ...preview.value,
      dealId: dealId.value,
      validUntil: validUntil.value,
      note: note.value.trim(),
    })
  }

  return {
    dealId,
    validUntil,
    discount,
    note,
    lines,
    parsed,
    preview,
    errors,
    hasLineError,
    addLine,
    removeLine,
    submit,
  }
}
