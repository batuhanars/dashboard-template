<script setup lang="ts">
import { CircleCheck } from 'lucide-vue-next'
import { formatCurrency } from '@/lib/format'
import type { FinanceOverview } from './useFinanceOverview'

const props = defineProps<{ overview: FinanceOverview }>()
const { overdue, overdueCount } = props.overview
</script>

<template>
  <PanelCard
    :title="$t('finance.overview.overdue')"
    :subtitle="$t('finance.overview.overdueDesc', { count: overdueCount })"
    flush
  >
    <template #actions>
      <RouterLink
        :to="{ name: 'finance-invoices', query: { state: 'overdue' } }"
        class="text-primary text-xs font-medium hover:underline"
      >
        {{ $t('finance.overview.all') }}
      </RouterLink>
    </template>
    <ul v-if="overdue.length" class="divide-border/60 divide-y border-t">
      <li v-for="item in overdue" :key="item.no" class="flex items-center gap-4 px-5 py-3 text-sm">
        <div class="min-w-0 flex-1">
          <RouterLink
            :to="{ name: 'finance-account', params: { id: item.contact.id } }"
            class="block truncate font-medium hover:underline"
          >
            {{ item.contact.name }}
          </RouterLink>
          <RouterLink
            :to="{ name: 'finance-invoice', params: { no: item.no } }"
            class="text-primary text-xs font-medium tabular-nums hover:underline"
          >
            {{ item.no }}
          </RouterLink>
        </div>
        <div class="text-right tabular-nums">
          <p class="font-semibold">{{ formatCurrency(item.remaining) }}</p>
          <p class="text-destructive text-xs">
            {{ $t('finance.daysLate', { count: item.daysLate }) }}
          </p>
        </div>
      </li>
    </ul>
    <EmptyState v-else :icon="CircleCheck" :title="$t('finance.overview.noOverdue')" />
  </PanelCard>
</template>
