import type { Product } from '../products'
import { useEcommerceStore } from '../store'

export function useProductNames() {
  const { t } = useI18n()
  const { products } = storeToRefs(useEcommerceStore())

  const nameOf = (product: Product) => (product.nameKey ? t(product.nameKey) : product.name)
  function nameById(id: string): string {
    const product = products.value.find((item) => item.id === id)
    return product ? nameOf(product) : '—'
  }
  return { nameOf, nameById }
}
