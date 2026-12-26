import { presetRange, type DateRange } from '@/lib/date-range'
import { turkeyProvinces } from '@/lib/turkey-provinces'
import { itemCount, orderTotal } from '../orders'
import {
  bucketsOf,
  changePct,
  dayCount,
  granularityOf,
  ordersIn,
  periodOf,
  seriesOf,
  shiftPeriod,
  sumBy,
  totalSales,
} from '../sales'
import { useEcommerceStore } from '../store'

const TOP_COUNT = 6
const provinceNames = new Map(turkeyProvinces.map(({ plate, name }) => [plate, name]))

/** Özet sayfası: seçili dönemin satışları ve bir önceki eşit dönemle karşılaştırması. */
export function useSalesOverview() {
  const { t } = useI18n()
  const { orders } = storeToRefs(useEcommerceStore())
  const range = ref<DateRange | null>(presetRange('last30'))

  const days = computed(() => (range.value ? dayCount(range.value) : 0))
  const period = computed(() => periodOf(range.value ?? presetRange('last30')))
  const sold = computed(() => orders.value.filter((order) => order.status !== 'cancelled'))
  const current = computed(() => ordersIn(sold.value, period.value))
  const previous = computed(() => {
    const window = shiftPeriod(period.value, -days.value)
    const firstOrder = orders.value.at(-1)?.history.new ?? ''
    // Kayıtlar o kadar geriye gitmiyorsa karşılaştırma yanıltır
    return window.start.toISOString() < firstOrder ? null : ordersIn(sold.value, window)
  })

  const granularity = computed(() => granularityOf(days.value))
  const buckets = computed(() => bucketsOf(period.value, granularity.value))
  const salesSeries = computed(() =>
    seriesOf(current.value, buckets.value, granularity.value, orderTotal),
  )
  const orderSeries = computed(() =>
    seriesOf(current.value, buckets.value, granularity.value, () => 1),
  )
  const previousSeries = computed(
    () =>
      previous.value &&
      seriesOf(previous.value, buckets.value, granularity.value, orderTotal, days.value),
  )

  const measure = (list: typeof current.value) => ({
    sales: totalSales(list),
    orders: list.length,
    basket: list.length ? totalSales(list) / list.length : 0,
    customers: new Set(list.map((order) => order.customer.id)).size,
  })
  const totals = computed(() => measure(current.value))
  const changes = computed(() => {
    const before = previous.value && measure(previous.value)
    const change = (key: keyof typeof totals.value) =>
      before ? changePct(totals.value[key], before[key]) : undefined
    return {
      sales: change('sales'),
      orders: change('orders'),
      basket: change('basket'),
      customers: change('customers'),
    }
  })

  const provinces = computed(() =>
    sumBy(current.value.map((order) => [order.customer.province, orderTotal(order)] as const)).map(
      (item) => ({ ...item, name: provinceNames.get(item.id) ?? '' }),
    ),
  )
  const provinceValues = computed(() =>
    Object.fromEntries(provinces.value.map(({ id, value }) => [id, value])),
  )
  const topProducts = computed(() =>
    sumBy(
      current.value.flatMap((order) =>
        order.items.map((item) => [item.productId, item.quantity] as const),
      ),
    )
      .slice(0, TOP_COUNT)
      .map((item) => ({ ...item, name: t(`ecommerce.product.${item.id}`) })),
  )
  const soldItems = computed(() => current.value.reduce((sum, order) => sum + itemCount(order), 0))

  return {
    range,
    viewKey: computed(() => `${range.value?.from}-${range.value?.to}`),
    totals,
    changes,
    buckets,
    granularity,
    salesSeries,
    orderSeries,
    previousSeries,
    provinceValues,
    topProvinces: computed(() => provinces.value.slice(0, TOP_COUNT)),
    provinces,
    topProducts,
    soldItems,
  }
}

export type SalesOverview = ReturnType<typeof useSalesOverview>
