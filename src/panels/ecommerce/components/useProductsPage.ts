import dayjs from 'dayjs'
import { inNumberRange, numberRangeText, parseNumberRange, sliderBounds } from '@/lib/number-range'
import { foldText } from '@/lib/search'
import { sumBy } from '@/lib/period'
import { PRODUCT_CATEGORIES, needsRestock, type Product, type ProductCategory } from '../products'
import { ordersIn } from '../sales'
import { useEcommerceStore } from '../store'
import { useProductNames } from './useProductNames'

const SOLD_DAYS = 30

export type ProductRow = Product & { label: string; sold: number }
export type ProductFilter = 'all' | 'restock' | 'inactive'

const filters: Record<ProductFilter, (product: Product) => boolean> = {
  all: () => true,
  restock: needsRestock,
  inactive: (product) => !product.active,
}
const FILTERS = Object.keys(filters) as ProductFilter[]

export function useProductsPage() {
  const { orders, products } = storeToRefs(useEcommerceStore())
  const { nameOf } = useProductNames()
  const { param, patch, filter, search, pageIndex } = useListQuery()

  const view = computed<ProductFilter>({
    get: () => FILTERS.find((value) => value === param('view')) ?? 'all',
    set: (value) => patch({ view: value === 'all' ? undefined : value, page: undefined }),
  })
  const category = computed<ProductCategory | null>({
    get: () => PRODUCT_CATEGORIES.find((item) => item === param('category')) ?? null,
    set: (value) => patch({ category: value ?? undefined, page: undefined }),
  })

  const priceQuery = filter('price')
  const price = computed({
    get: () => parseNumberRange(priceQuery.value),
    set: (value) => (priceQuery.value = numberRangeText(value)),
  })
  const priceBounds = computed(() => sliderBounds(products.value.map((item) => item.price)))

  const sold = computed(() => {
    const now = dayjs()
    const recent = ordersIn(orders.value, { start: now.subtract(SOLD_DAYS, 'day'), end: now })
      .filter(({ status }) => status !== 'cancelled')
      .flatMap(({ items }) => items.map((item) => [item.productId, item.quantity] as const))
    return new Map(sumBy(recent).map(({ id, value }) => [id, value]))
  })
  const found = computed<ProductRow[]>(() => {
    const query = foldText(search.value.trim())
    return products.value
      .filter((product) => !category.value || product.category === category.value)
      .filter((product) => inNumberRange(product.price, price.value))
      .map((product) => ({
        ...product,
        label: nameOf(product),
        sold: sold.value.get(product.id) ?? 0,
      }))
      .filter(({ label, sku }) => foldText(`${label} ${sku}`).includes(query))
  })
  const counts = computed(() =>
    FILTERS.map((value) => ({ value, count: found.value.filter(filters[value]).length })),
  )
  const list = useListRows(
    computed(() => found.value.filter(filters[view.value])),
    {
      name: (a, b) => a.label.localeCompare(b.label, 'tr'),
      price: (a, b) => a.price - b.price,
      stock: (a, b) => a.stock - b.stock,
      sold: (a, b) => a.sold - b.sold,
    },
    pageIndex,
  )

  return { view, category, price, priceBounds, search, pageIndex, counts, ...list }
}
