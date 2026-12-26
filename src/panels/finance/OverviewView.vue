<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import { formatCurrency } from '@/lib/format'
import OverviewAging from './components/OverviewAging.vue'
import OverviewCashFlow from './components/OverviewCashFlow.vue'
import OverviewKpis from './components/OverviewKpis.vue'
import OverviewOverdue from './components/OverviewOverdue.vue'
import OverviewUpcoming from './components/OverviewUpcoming.vue'
import { useFinanceOverview } from './components/useFinanceOverview'

const { t } = useI18n()
const overview = useFinanceOverview()
const { categories, customers } = overview

const categoryItems = computed(() =>
  categories.value.map((item) => ({ ...item, name: t(`finance.category.${item.id}`) })),
)
const formatWhole = (value: number) => formatCurrency(Math.round(value))
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('finance.overview.title') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('finance.overview.subtitle') }}</p>
      </div>
      <Button as-child>
        <RouterLink :to="{ name: 'finance-invoice-new' }">
          <Plus />{{ $t('finance.invoice.new') }}
        </RouterLink>
      </Button>
    </div>
    <OverviewKpis :overview="overview" />
    <div class="grid gap-5 xl:grid-cols-3">
      <OverviewCashFlow class="xl:col-span-2" :overview="overview" />
      <OverviewAging :overview="overview" />
    </div>
    <div class="grid gap-5 lg:grid-cols-2">
      <OverviewOverdue :overview="overview" />
      <OverviewUpcoming :overview="overview" />
    </div>
    <div class="grid gap-5 lg:grid-cols-2">
      <RankedList
        :title="$t('finance.overview.categories')"
        :subtitle="$t('finance.overview.last90')"
        :items="categoryItems"
        :format="formatWhole"
      />
      <RankedList
        :title="$t('finance.overview.customers')"
        :subtitle="$t('finance.overview.customersDesc')"
        :items="customers"
        :format="formatWhole"
      />
    </div>
  </div>
</template>
