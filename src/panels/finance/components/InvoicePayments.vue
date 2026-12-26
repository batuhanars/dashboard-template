<script setup lang="ts">
import { X } from 'lucide-vue-next'
import { formatCurrency, formatDate } from '@/lib/format'
import type { InvoiceSummary } from '../invoices'
import { useInvoiceActions } from './useInvoiceActions'

defineProps<{ invoice: InvoiceSummary }>()
const { removePayment } = useInvoiceActions()
</script>

<template>
  <PanelCard :title="$t('finance.payment.title')">
    <ProgressBar
      :value="invoice.total ? (invoice.paid / invoice.total) * 100 : 0"
      :tone="invoice.remaining ? 'info' : 'success'"
      :label="$t('finance.payment.paid')"
    />
    <dl class="mt-4 space-y-2 text-sm tabular-nums">
      <div class="flex justify-between gap-3">
        <dt class="text-muted-foreground">{{ $t('finance.payment.paid') }}</dt>
        <dd class="font-medium">{{ formatCurrency(invoice.paid) }}</dd>
      </div>
      <div class="flex justify-between gap-3">
        <dt class="text-muted-foreground">{{ $t('finance.payment.remaining') }}</dt>
        <dd class="font-semibold">{{ formatCurrency(invoice.remaining) }}</dd>
      </div>
    </dl>
    <ul v-if="invoice.payments.length" class="divide-border/60 mt-4 divide-y border-t">
      <li
        v-for="payment in invoice.payments"
        :key="payment.id"
        class="flex items-center gap-2 py-2.5 text-sm last:pb-0"
      >
        <div class="min-w-0 flex-1">
          <p class="font-medium">{{ $t(`finance.method.${payment.method}`) }}</p>
          <p class="text-muted-foreground text-xs">{{ formatDate(payment.date) }}</p>
        </div>
        <span class="tabular-nums">{{ formatCurrency(payment.amount) }}</span>
        <Button
          size="icon-sm"
          variant="ghost"
          :aria-label="$t('finance.payment.remove')"
          :data-tip="$t('finance.payment.remove')"
          @click="removePayment(invoice, payment.id)"
        >
          <X />
        </Button>
      </li>
    </ul>
  </PanelCard>
</template>
