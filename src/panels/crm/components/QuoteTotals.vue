<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import { VAT_RATE, quoteTotals, type Quote } from '../quotes'

const props = defineProps<{ quote: Pick<Quote, 'lines' | 'discount'> }>()
const totals = computed(() => quoteTotals(props.quote))
</script>

<template>
  <dl class="space-y-2 text-sm tabular-nums">
    <div class="flex justify-between gap-4">
      <dt class="text-muted-foreground">{{ $t('crm.quote.gross') }}</dt>
      <dd>{{ formatCurrency(totals.gross) }}</dd>
    </div>
    <div v-if="quote.discount" class="flex justify-between gap-4">
      <dt class="text-muted-foreground">
        {{ $t('crm.quote.discountRate', { rate: String(quote.discount).replace('.', ',') }) }}
      </dt>
      <dd>−{{ formatCurrency(totals.discount) }}</dd>
    </div>
    <div class="flex justify-between gap-4">
      <dt class="text-muted-foreground">{{ $t('crm.quote.vat', { rate: VAT_RATE }) }}</dt>
      <dd>{{ formatCurrency(totals.vat) }}</dd>
    </div>
    <div class="flex justify-between gap-4 border-t pt-2.5 text-base font-bold">
      <dt>{{ $t('crm.quote.total') }}</dt>
      <dd>{{ formatCurrency(totals.total) }}</dd>
    </div>
  </dl>
</template>
