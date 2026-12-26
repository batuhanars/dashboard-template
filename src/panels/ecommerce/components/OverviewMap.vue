<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import type { SalesOverview } from './useSalesOverview'

const props = defineProps<{ overview: SalesOverview }>()
const { t } = useI18n()

const selected = ref<number | null>(null)
const format = (value: number) => formatCurrency(Math.round(value))

const summary = computed(() => {
  if (selected.value === null) return t('ecommerce.overview.mapDesc')
  const index = props.overview.provinces.value.findIndex(({ id }) => id === selected.value)
  const province = props.overview.provinces.value[index]
  return province
    ? t('ecommerce.overview.provinceSales', {
        name: province.name,
        rank: index + 1,
        sales: format(province.value),
      })
    : t('ecommerce.overview.noSales')
})
</script>

<template>
  <div class="grid gap-5 xl:grid-cols-3">
    <PanelCard class="xl:col-span-2" :title="$t('ecommerce.overview.map')" :subtitle="summary">
      <TurkeyMap
        v-model:selected="selected"
        :values="overview.provinceValues.value"
        :format="format"
        :label="$t('ecommerce.overview.map')"
      />
    </PanelCard>
    <RankedList
      v-model:selected="selected"
      :title="$t('ecommerce.overview.topProvinces')"
      :subtitle="$t('ecommerce.overview.topProvincesDesc')"
      :items="overview.topProvinces.value"
      :format="format"
      selectable
    />
  </div>
</template>
