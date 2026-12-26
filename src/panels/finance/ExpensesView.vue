<script setup lang="ts">
import {
  AlarmClock,
  ArrowUpFromLine,
  CalendarRange,
  Check,
  CircleCheck,
  Plus,
} from 'lucide-vue-next'
import { formatCurrency } from '@/lib/format'
import ExpenseBudget from './components/ExpenseBudget.vue'
import ExpenseSheet from './components/ExpenseSheet.vue'
import { useExpenseActions } from './components/useExpenseActions'
import { useExpenseColumns } from './components/useExpenseColumns'
import { useExpenseEditor } from './components/useExpenseEditor'
import { useExpensesPage } from './components/useExpensesPage'
import type { ExpenseSummary } from './expenses'

const { t } = useI18n()
const page = useExpensesPage()
const { state, category, range, search, sorting, pageIndex, pageCount, rows, kpis, budget } = page
const editor = useExpenseEditor()
const { pay } = useExpenseActions()
const columns = useExpenseColumns({ edit: editor.edit, pay })

const tabs = computed(() =>
  page.counts.value.map((item) => ({
    ...item,
    label: item.value === 'all' ? t('common.all') : t(`finance.expenseState.${item.value}`),
  })),
)
const cards = computed(() => [
  { key: 'paid', icon: CircleCheck, value: kpis.value.paid },
  { key: 'payable', icon: ArrowUpFromLine, value: kpis.value.payable },
  { key: 'overdue', icon: AlarmClock, value: kpis.value.overdue },
  { key: 'average', icon: CalendarRange, value: kpis.value.average },
])
const formatWhole = (value: number) => formatCurrency(Math.round(value))

const selected = shallowRef<ExpenseSummary[]>([])
const payable = computed(() => selected.value.filter(({ paidAt }) => !paidAt))
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('finance.nav.expenses') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('finance.expense.subtitle') }}</p>
      </div>
      <Button @click="editor.create()"><Plus />{{ $t('finance.expense.new') }}</Button>
    </div>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        v-for="card in cards"
        :key="card.key"
        :label="$t(`finance.expense.kpi.${card.key}`)"
        :value="card.value"
        :format="formatWhole"
        :icon="card.icon"
      />
    </div>
    <ExpenseBudget v-model="category" :items="budget" />
    <FolderTabs v-model="state" :items="tabs">
      <DataTable
        enable-row-selection
        :columns="columns"
        :data="rows"
        :page-count="pageCount"
        :page-index="pageIndex"
        :initial-filter="search"
        @row-selection-change="selected = $event"
        @update:global-filter="search = $event"
        @update:sorting="sorting = $event"
        @update:pagination="pageIndex = $event.pageIndex"
      >
        <template #toolbar>
          <Button v-if="payable.length" size="sm" @click="pay(payable)">
            <Check />{{ $t('finance.expense.paySelected', { count: payable.length }) }}
          </Button>
          <DateRangePicker
            v-model="range"
            clearable
            class="w-full sm:ml-auto sm:w-64"
            align="end"
            :placeholder="$t('finance.expense.anyDate')"
          />
        </template>
      </DataTable>
    </FolderTabs>
    <ExpenseSheet :editor="editor" />
  </div>
</template>
