<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import type { InvoiceSummary } from '../invoices'

const props = defineProps<{ invoice: InvoiceSummary }>()
const { t } = useI18n()

const to = computed(() => {
  const { name, person, email } = props.invoice.contact
  return { name, details: [person, email].filter(Boolean) }
})
const dates = computed(() => [
  { label: t('finance.invoice.issueDate'), value: props.invoice.issueDate },
  { label: t('finance.invoice.dueDate'), value: props.invoice.dueDate },
])
const lines = computed(() =>
  props.invoice.lines.map((line) => ({ ...line, title: t(`finance.service.${line.product}`) })),
)
</script>

<template>
  <DocumentPaper
    :title="$t('finance.invoice.document')"
    :no="invoice.no"
    :to="to"
    :dates="dates"
    :lines="lines"
    :discount="invoice.discount"
    :note="invoice.note"
  >
    <template v-if="invoice.paid" #totals>
      <div class="flex justify-between gap-4">
        <dt class="text-muted-foreground">{{ $t('finance.payment.paid') }}</dt>
        <dd>−{{ formatCurrency(invoice.paid) }}</dd>
      </div>
      <div class="flex justify-between gap-4 font-semibold">
        <dt>{{ $t('finance.payment.remaining') }}</dt>
        <dd>{{ formatCurrency(invoice.remaining) }}</dd>
      </div>
    </template>
  </DocumentPaper>
</template>
