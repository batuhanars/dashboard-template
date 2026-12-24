import { formatCurrency, formatNumber } from '@/lib/format'
import type { ProvinceMetric } from '@/lib/mocks/data/provinces'
import { PROVINCE_METRICS, provinceValues } from '@/lib/mocks/data/provinces'
import type { TurkeyRegion } from '@/lib/turkey-provinces'
import { TURKEY_REGIONS, turkeyProvinces } from '@/lib/turkey-provinces'

const TOP_COUNT = 8

/** Harita sayfasının ölçü, il ve bölge seçimi ile bunlardan türeyen sıralamalar. */
export function useProvinceMap() {
  const metric = ref<ProvinceMetric>('revenue')
  const selected = ref<number | null>(null)
  const region = ref<TurkeyRegion | null>(null)

  const values = computed(() => provinceValues[metric.value])
  const format = computed(() => (metric.value === 'revenue' ? formatCurrency : formatNumber))
  const total = computed(() => Object.values(values.value).reduce((sum, value) => sum + value, 0))

  const ranked = computed(() =>
    turkeyProvinces
      .map((province) => ({ ...province, value: values.value[province.plate] ?? 0 }))
      .sort((a, b) => b.value - a.value)
      .map((province, i) => ({
        ...province,
        rank: i + 1,
        share: (province.value / total.value) * 100,
      })),
  )
  const top = computed(() =>
    ranked.value
      .filter((province) => !region.value || province.region === region.value)
      .slice(0, TOP_COUNT),
  )
  const regions = computed(() =>
    TURKEY_REGIONS.map((key) => {
      const value = ranked.value
        .filter((province) => province.region === key)
        .reduce((sum, province) => sum + province.value, 0)
      return { key, value, share: (value / total.value) * 100 }
    }).sort((a, b) => b.value - a.value),
  )
  const highlighted = computed(() =>
    region.value
      ? turkeyProvinces.filter((p) => p.region === region.value).map((p) => p.plate)
      : null,
  )

  const detail = computed(() => {
    const province = ranked.value.find((item) => item.plate === selected.value)
    if (!province) return null
    return {
      ...province,
      metrics: PROVINCE_METRICS.map((key) => ({
        key,
        value: provinceValues[key][province.plate] ?? 0,
        format: key === 'revenue' ? formatCurrency : formatNumber,
      })),
    }
  })

  function toggleRegion(key: TurkeyRegion) {
    region.value = region.value === key ? null : key
  }

  return {
    metric,
    selected,
    region,
    values,
    format,
    top,
    regions,
    highlighted,
    detail,
    toggleRegion,
  }
}

export type RankedProvince = ReturnType<typeof useProvinceMap>['top']['value'][number]
export type RegionTotal = ReturnType<typeof useProvinceMap>['regions']['value'][number]
export type ProvinceDetail = NonNullable<ReturnType<typeof useProvinceMap>['detail']['value']>
