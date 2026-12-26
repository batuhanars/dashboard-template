<script setup lang="ts">
import { Check, CircleCheck } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { formatCurrency, formatDayMonth } from '@/lib/format'
import type { Expense } from '../expenses'
import { useFinanceStore } from '../store'
import type { FinanceOverview } from './useFinanceOverview'

const props = defineProps<{ overview: FinanceOverview }>()
const { upcoming, today } = props.overview
const { t } = useI18n()
const store = useFinanceStore()

function pay({ id, payee }: Expense) {
  store.setExpensePaid(id, store.today)
  toast.success(t('finance.toast.expensePaid', { payee }), {
    action: { label: t('common.undo'), onClick: () => store.setExpensePaid(id, null) },
  })
}
</script>

<template>
  <PanelCard
    :title="$t('finance.overview.upcoming')"
    :subtitle="$t('finance.overview.upcomingDesc')"
    flush
  >
    <ul v-if="upcoming.length" class="divide-border/60 divide-y border-t">
      <li v-for="item in upcoming" :key="item.id" class="flex items-center gap-4 px-5 py-3 text-sm">
        <div class="min-w-0 flex-1">
          <p class="truncate font-medium">{{ item.payee }}</p>
          <p class="text-muted-foreground text-xs">{{ $t(`finance.category.${item.category}`) }}</p>
        </div>
        <div class="text-right tabular-nums">
          <p class="font-semibold">{{ formatCurrency(item.amount) }}</p>
          <p
            class="text-xs"
            :class="item.dueDate < today ? 'text-destructive' : 'text-muted-foreground'"
          >
            {{ item.dueDate === today ? $t('finance.today') : formatDayMonth(item.dueDate) }}
          </p>
        </div>
        <Button
          size="icon-sm"
          variant="outline"
          :aria-label="$t('finance.overview.payNamed', { payee: item.payee })"
          :title="$t('finance.overview.pay')"
          @click="pay(item)"
        >
          <Check />
        </Button>
      </li>
    </ul>
    <EmptyState v-else :icon="CircleCheck" :title="$t('finance.overview.noUpcoming')" />
  </PanelCard>
</template>
