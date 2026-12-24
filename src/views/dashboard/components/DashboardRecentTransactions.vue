<script setup lang="ts">
import { formatCurrency, formatDate, initials } from '@/lib/format'
import type { Tone } from '@/lib/tones'
import type { Transaction } from '@/types/api'

defineProps<{ transactions: Transaction[] }>()

const statusTone: Record<Transaction['status'], Tone> = {
  completed: 'success',
  pending: 'warning',
  failed: 'danger',
}
</script>

<template>
  <PanelCard :title="$t('dashboard.recentTransactions')" flush>
    <ul v-if="transactions.length" class="divide-border/60 divide-y border-t">
      <li
        v-for="tx in transactions"
        :key="tx.id"
        class="hover:bg-muted/50 flex items-center gap-3 px-5 py-3 transition-colors"
      >
        <div
          class="bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold"
        >
          {{ initials(tx.customerName) }}
        </div>
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold">{{ tx.customerName }}</p>
          <p class="text-muted-foreground text-xs">{{ formatDate(tx.createdAt) }}</p>
        </div>
        <div class="flex shrink-0 flex-col items-end gap-1">
          <p class="text-sm font-semibold tabular-nums">
            {{ formatCurrency(tx.amount, tx.currency) }}
          </p>
          <StatusBadge :tone="statusTone[tx.status]">
            {{ $t(`dashboard.txStatus.${tx.status}`) }}
          </StatusBadge>
        </div>
      </li>
    </ul>
    <EmptyState v-else :title="$t('common.noRecords')" />
  </PanelCard>
</template>
