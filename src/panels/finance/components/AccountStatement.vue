<script setup lang="ts">
import dayjs from 'dayjs'
import { ReceiptText } from 'lucide-vue-next'
import type { DateRange } from '@/lib/date-range'
import { formatCurrency, formatDate } from '@/lib/format'
import { netOf, type Account } from '../accounts'
import { useFinanceStore } from '../store'
import AccountBalance from './AccountBalance.vue'

const PERIOD_DAYS = 90

const props = defineProps<{ account: Account }>()
const store = useFinanceStore()

const range = ref<DateRange | null>({
  from: dayjs(store.today).subtract(PERIOD_DAYS, 'day').format('YYYY-MM-DD'),
  to: store.today,
})

/** Dönem öncesi devreden bakiye olarak ilk satıra yazılır. */
const statement = computed(() => {
  const { from, to } = range.value ?? { from: '', to: '9999' }
  const { entries } = props.account
  const opening = netOf(entries.filter(({ date }) => date < from))
  const inPeriod = entries.filter(({ date }) => date >= from && date <= to)
  const rows = inPeriod.map((entry, i) => ({
    ...entry,
    balance: opening + netOf(inPeriod.slice(0, i + 1)),
  }))
  return {
    opening,
    rows,
    debit: inPeriod.reduce((sum, { debit }) => sum + debit, 0),
    credit: inPeriod.reduce((sum, { credit }) => sum + credit, 0),
    closing: rows.at(-1)?.balance ?? opening,
  }
})
const amount = (value: number) => (value ? formatCurrency(value) : '')
</script>

<template>
  <PanelCard
    :title="$t('finance.account.statement')"
    class="min-w-0 print:border-0 print:shadow-none"
    flush
  >
    <template #actions>
      <DateRangePicker
        v-model="range"
        clearable
        class="w-68 print:hidden"
        align="end"
        :placeholder="$t('finance.account.allTime')"
      />
    </template>
    <!-- Yalnızca kağıtta: ekstrenin kimden kime ve hangi dönem olduğu -->
    <div class="hidden justify-between gap-6 px-5 pb-6 text-sm print:flex">
      <div>
        <p class="font-bold">{{ $t('document.seller.name') }}</p>
        <p class="text-muted-foreground mt-1 text-xs whitespace-pre-line">
          {{ $t('document.seller.address') }}
        </p>
      </div>
      <div class="text-right">
        <p class="font-semibold">{{ account.name }}</p>
        <p class="text-muted-foreground text-xs">
          {{
            range
              ? `${formatDate(range.from)} – ${formatDate(range.to)}`
              : $t('finance.account.allTime')
          }}
        </p>
      </div>
    </div>
    <div class="overflow-x-auto border-t">
      <table class="w-full min-w-xl text-sm tabular-nums print:min-w-0">
        <thead class="text-muted-foreground bg-muted/40 border-b text-xs">
          <tr>
            <th class="px-5 py-2.5 text-left font-medium">{{ $t('finance.account.date') }}</th>
            <th class="py-2.5 text-left font-medium">{{ $t('finance.account.entry') }}</th>
            <th class="py-2.5 pl-4 text-right font-medium">{{ $t('finance.account.debit') }}</th>
            <th class="py-2.5 pl-4 text-right font-medium">{{ $t('finance.account.credit') }}</th>
            <th class="px-5 py-2.5 text-right font-medium">{{ $t('finance.account.balance') }}</th>
          </tr>
        </thead>
        <tbody class="divide-border/60 divide-y">
          <tr v-if="range" class="text-muted-foreground">
            <td class="px-5 py-3">{{ formatDate(range.from) }}</td>
            <td class="py-3" colspan="3">{{ $t('finance.account.opening') }}</td>
            <td class="px-5 py-3 text-right">{{ formatCurrency(statement.opening) }}</td>
          </tr>
          <tr v-for="row in statement.rows" :key="row.key" class="break-inside-avoid">
            <td class="text-muted-foreground px-5 py-3 whitespace-nowrap">
              {{ formatDate(row.date) }}
            </td>
            <td class="py-3">
              <p class="font-medium">{{ $t(`finance.account.ledger.${row.kind}`) }}</p>
              <RouterLink
                v-if="row.invoiceNo"
                :to="{ name: 'finance-invoice', params: { no: row.invoiceNo } }"
                class="text-primary text-xs hover:underline"
              >
                {{ row.reference }}
              </RouterLink>
              <p v-else class="text-muted-foreground text-xs">{{ row.reference }}</p>
            </td>
            <td class="py-3 pl-4 text-right">{{ amount(row.debit) }}</td>
            <td class="py-3 pl-4 text-right">{{ amount(row.credit) }}</td>
            <td class="px-5 py-3 text-right font-medium">{{ formatCurrency(row.balance) }}</td>
          </tr>
        </tbody>
        <!-- Kağıtta tfoot her sayfada yinelenir; toplam yalnızca sonda durmalı -->
        <tfoot v-if="statement.rows.length" class="border-t font-semibold print:table-row-group">
          <tr class="align-top">
            <td class="px-5 py-3" colspan="2">{{ $t('finance.account.totals') }}</td>
            <td class="py-3 pl-4 text-right">{{ formatCurrency(statement.debit) }}</td>
            <td class="py-3 pl-4 text-right">{{ formatCurrency(statement.credit) }}</td>
            <td class="px-5 py-3 text-right"><AccountBalance :balance="statement.closing" /></td>
          </tr>
        </tfoot>
      </table>
    </div>
    <EmptyState
      v-if="!statement.rows.length"
      :icon="ReceiptText"
      :title="$t('finance.account.noEntries')"
    />
  </PanelCard>
</template>
