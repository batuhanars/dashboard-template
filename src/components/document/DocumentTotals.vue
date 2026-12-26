<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import { VAT_RATE, documentTotals, type DocumentAmounts } from '@/lib/documents'

/** Ara toplam, indirim, KDV ve genel toplam; ek satırlar slot'tan gelir. */
const props = defineProps<{ amounts: DocumentAmounts }>()
const totals = computed(() => documentTotals(props.amounts))
</script>

<template>
  <dl class="space-y-2 text-sm tabular-nums">
    <div class="flex justify-between gap-4">
      <dt class="text-muted-foreground">{{ $t('document.gross') }}</dt>
      <dd>{{ formatCurrency(totals.gross) }}</dd>
    </div>
    <div v-if="amounts.discount" class="flex justify-between gap-4">
      <dt class="text-muted-foreground">
        {{ $t('document.discountRate', { rate: String(amounts.discount).replace('.', ',') }) }}
      </dt>
      <dd>−{{ formatCurrency(totals.discount) }}</dd>
    </div>
    <div class="flex justify-between gap-4">
      <dt class="text-muted-foreground">{{ $t('document.vat', { rate: VAT_RATE }) }}</dt>
      <dd>{{ formatCurrency(totals.vat) }}</dd>
    </div>
    <div class="flex justify-between gap-4 border-t pt-2.5 text-base font-bold">
      <dt>{{ $t('document.total') }}</dt>
      <dd>{{ formatCurrency(totals.total) }}</dd>
    </div>
    <slot />
  </dl>
</template>
