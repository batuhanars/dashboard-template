<script setup lang="ts">
import { CalendarClock, Hourglass, Plus, Target, Timer } from 'lucide-vue-next'
import { formatCurrency, formatNumber, formatShare } from '@/lib/format'
import { useQuoteColumns } from './components/useQuoteColumns'
import { useQuotesPage } from './components/useQuotesPage'

const { t } = useI18n()
const { state, range, search, sorting, pageIndex, counts, kpis, pageCount, rows } = useQuotesPage()
const columns = useQuoteColumns()

const tabs = computed(() =>
  counts.value.map((item) => ({
    ...item,
    label: item.value === 'all' ? t('common.all') : t(`crm.quoteState.${item.value}`),
  })),
)
const cards = computed(() => [
  {
    key: 'waiting',
    icon: Hourglass,
    value: kpis.value.waiting,
    format: (value: number) => formatCurrency(Math.round(value)),
  },
  { key: 'expiring', icon: CalendarClock, value: kpis.value.expiring, format: formatNumber },
  { key: 'acceptance', icon: Target, value: kpis.value.acceptance, format: formatShare },
  {
    key: 'response',
    icon: Timer,
    value: kpis.value.response,
    format: (value: number) => t('crm.board.days', { count: Math.round(value) }),
  },
])
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('crm.nav.quotes') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('crm.quote.subtitle') }}</p>
      </div>
      <Button as-child>
        <RouterLink :to="{ name: 'crm-quote-new' }"><Plus />{{ $t('crm.quote.new') }}</RouterLink>
      </Button>
    </div>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        v-for="card in cards"
        :key="card.key"
        :label="$t(`crm.quote.kpi.${card.key}`)"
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
            :placeholder="$t('crm.quote.anyDate')"
          />
        </template>
      </DataTable>
    </FolderTabs>
  </div>
</template>
