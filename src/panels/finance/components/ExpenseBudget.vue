<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import type { ExpenseCategory } from '../expenses'

defineProps<{ items: readonly { category: ExpenseCategory; spent: number; budget: number }[] }>()
/** Seçili tür; yeniden tıklanınca süzgeç kalkar. */
const selected = defineModel<string>({ required: true })
</script>

<template>
  <PanelCard
    :title="$t('finance.expense.budget')"
    :subtitle="$t('finance.expense.budgetDesc')"
    content-class="grid grid-cols-2 gap-2 xl:grid-cols-4"
  >
    <button
      v-for="{ category, spent, budget } in items"
      :key="category"
      type="button"
      class="hover:bg-muted/50 focus-visible:ring-ring/50 flex flex-col rounded-lg border p-3 text-left transition-colors outline-none focus-visible:ring-3"
      :class="selected === category && 'border-primary bg-primary/5'"
      :aria-pressed="selected === category"
      @click="selected = selected === category ? '' : category"
    >
      <span class="flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
        <span class="font-medium">{{ $t(`finance.category.${category}`) }}</span>
        <span v-if="spent > budget" class="text-destructive text-xs">
          {{ $t('finance.expense.overBudget', { amount: formatCurrency(spent - budget) }) }}
        </span>
      </span>
      <span class="mt-1 mb-2 flex flex-wrap items-baseline gap-x-1 text-sm tabular-nums">
        <span class="font-semibold">{{ formatCurrency(spent) }}</span>
        <span class="text-muted-foreground text-xs">
          {{ $t('finance.expense.ofBudget', { amount: formatCurrency(budget) }) }}
        </span>
      </span>
      <ProgressBar
        class="mt-auto"
        :value="(spent / budget) * 100"
        :tone="spent > budget ? 'danger' : 'info'"
        :label="$t(`finance.category.${category}`)"
      />
    </button>
  </PanelCard>
</template>
