<script setup lang="ts">
import { AlarmClock, FileText, HandCoins, Plus, Timer } from 'lucide-vue-next'
import { formatCurrency } from '@/lib/format'
import { useInvoiceColumns } from './components/useInvoiceColumns'
import { useInvoicesPage } from './components/useInvoicesPage'

const { t } = useI18n()
const { state, range, search, sorting, pageIndex, counts, kpis, pageCount, rows } =
  useInvoicesPage()
const columns = useInvoiceColumns()

const tabs = computed(() =>
  counts.value.map((item) => ({
    ...item,
    label: item.value === 'all' ? t('common.all') : t(`finance.state.${item.value}`),
  })),
)
const formatWhole = (value: number) => formatCurrency(Math.round(value))
const formatDays = (value: number) => t('finance.days', { count: Math.round(value) })
const cards = computed(() => [
  { key: 'issued', icon: FileText, value: kpis.value.issued, format: formatWhole },
  { key: 'receivable', icon: HandCoins, value: kpis.value.receivable, format: formatWhole },
  { key: 'overdue', icon: AlarmClock, value: kpis.value.overdue, format: formatWhole },
  { key: 'collectDays', icon: Timer, value: kpis.value.collectDays, format: formatDays },
])
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('finance.nav.invoices') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('finance.invoice.subtitle') }}</p>
      </div>
      <Button as-child>
        <RouterLink :to="{ name: 'finance-invoice-new' }">
          <Plus />{{ $t('finance.invoice.new') }}
        </RouterLink>
      </Button>
    </div>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        v-for="card in cards"
        :key="card.key"
        :label="$t(`finance.invoice.kpi.${card.key}`)"
        :value="card.value"
        :format="card.format"
        :icon="card.icon"
      />
    </div>
    <FolderTabs v-model="state" :items="tabs">
      <DataTable
        :columns="columns"
        :data="rows"
        :page-count="pageCount"
        :page-index="pageIndex"
        :initial-filter="search"
        @update:global-filter="search = $event"
        @update:sorting="sorting = $event"
        @update:pagination="pageIndex = $event.pageIndex"
      >
        <template #toolbar>
          <DateRangePicker
            v-model="range"
            clearable
            class="w-full sm:ml-auto sm:w-64"
            align="end"
            :placeholder="$t('finance.invoice.anyDate')"
          />
        </template>
      </DataTable>
    </FolderTabs>
  </div>
</template>
