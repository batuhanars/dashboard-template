import type { Ref } from 'vue'
import { decimalText, parseDecimal } from '@/lib/decimal'
import type { DocumentLine } from '@/lib/documents'

/** Sayılar yazılırken metin olarak tutulur. */
export interface LineFields<P extends string> {
  key: number
  product: P
  description: string
  quantity: string
  unitPrice: string
}

/**
 * Kalemli belge formunun satırları ve indirimi. `LineItemsEditor` ve `DocumentSummary` çizer;
 * kaydederken `validate()` true dönerse `values` kullanılır.
 */
export function useDocumentLines<P extends string>(
  initial: { lines: readonly DocumentLine<P>[]; discount: number },
  defaultProduct: P,
) {
  let lastKey = 0
  const createLine = (line?: Partial<DocumentLine<P>>): LineFields<P> => ({
    key: (lastKey += 1),
    product: line?.product ?? defaultProduct,
    description: line?.description ?? '',
    quantity: decimalText(line?.quantity ?? 1),
    unitPrice: line?.unitPrice ? decimalText(line.unitPrice) : '',
  })

  const lines = ref(initial.lines.length ? initial.lines.map(createLine) : [createLine()]) as Ref<
    LineFields<P>[]
  >
  const discount = ref(initial.discount ? decimalText(initial.discount) : '')

  const rate = computed(() => (discount.value.trim() ? parseDecimal(discount.value) : 0))
  const isRateValid = computed(() => rate.value !== null && rate.value < 100)
  /** Eksik satırlar sıfır sayılır: özet yazılırken de doğru kalır. */
  const values = computed(() => ({
    lines: lines.value.map(
      ({ product, description, quantity, unitPrice }): DocumentLine<P> => ({
        product,
        description: description.trim(),
        quantity: parseDecimal(quantity) ?? 0,
        unitPrice: parseDecimal(unitPrice) ?? 0,
      }),
    ),
    discount: isRateValid.value ? (rate.value ?? 0) : 0,
  }))

  const submitted = ref(false)
  const errors = computed(() => ({
    discount: submitted.value && !isRateValid.value,
    lines: values.value.lines.map(({ quantity, unitPrice }) => ({
      quantity: submitted.value && !quantity,
      unitPrice: submitted.value && !unitPrice,
    })),
  }))
  const hasLineError = computed(() =>
    errors.value.lines.some(({ quantity, unitPrice }) => quantity || unitPrice),
  )

  const add = () => (lines.value = [...lines.value, createLine()])
  const remove = (key: number) => (lines.value = lines.value.filter((line) => line.key !== key))

  /** Henüz fiyat yazılmadıysa satırları verilenle değiştirir. */
  function prefill(line: Partial<DocumentLine<P>>) {
    if (lines.value.some(({ unitPrice }) => unitPrice)) return
    lines.value = [createLine(line)]
  }
  function validate(): boolean {
    submitted.value = true
    return !errors.value.discount && !hasLineError.value
  }

  return { lines, discount, values, errors, hasLineError, add, remove, prefill, validate }
}

export type DocumentLines<P extends string> = ReturnType<typeof useDocumentLines<P>>
