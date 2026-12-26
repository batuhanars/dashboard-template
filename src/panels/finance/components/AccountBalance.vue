<script setup lang="ts">
import { formatCurrency } from '@/lib/format'

/** Bakiye ve yönü: işaret yerine kimin borçlu olduğu yazılır. */
const props = defineProps<{ balance: number }>()
const side = computed(() =>
  props.balance > 0 ? 'receivable' : props.balance < 0 ? 'payable' : 'zero',
)
</script>

<template>
  <div>
    <p class="font-semibold tabular-nums">{{ formatCurrency(Math.abs(balance)) }}</p>
    <p
      class="text-xs"
      :class="side === 'payable' ? 'text-amber-700 dark:text-amber-400' : 'text-muted-foreground'"
    >
      {{ $t(`finance.account.side.${side}`) }}
    </p>
  </div>
</template>
