<script setup lang="ts">
import { Ban, Copy, FileCheck, HandCoins, Pencil, Printer, Trash2 } from 'lucide-vue-next'
import type { InvoiceSummary } from '../invoices'
import { useInvoiceActions } from './useInvoiceActions'

const props = defineProps<{ invoice: InvoiceSummary }>()
const emit = defineEmits<{ collect: [] }>()

const { t } = useI18n()
const { issue, cancel, remove, duplicate } = useInvoiceActions()

/** Tahsilatı olan fatura iptal edilmez; önce tahsilat silinir. */
const icons = computed(() => {
  const { status, payments } = props.invoice
  return [
    { key: 'print', icon: Printer, run: () => window.print() },
    { key: 'duplicate', icon: Copy, run: () => duplicate(props.invoice) },
    ...(status === 'draft'
      ? [{ key: 'remove', icon: Trash2, run: () => remove(props.invoice) }]
      : []),
    ...(status === 'issued' && !payments.length
      ? [{ key: 'cancel', icon: Ban, run: () => cancel(props.invoice) }]
      : []),
  ].map((item) => ({ ...item, label: t(`finance.action.${item.key}`) }))
})
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <Button
      v-for="item in icons"
      :key="item.key"
      variant="outline"
      size="icon"
      :aria-label="item.label"
      :data-tip="item.label"
      @click="item.run"
    >
      <component :is="item.icon" />
    </Button>
    <template v-if="invoice.status === 'draft'">
      <Button as-child variant="outline">
        <RouterLink :to="{ name: 'finance-invoice-edit', params: { no: invoice.no } }">
          <Pencil />{{ $t('finance.action.edit') }}
        </RouterLink>
      </Button>
      <Button @click="issue(invoice)"><FileCheck />{{ $t('finance.action.issue') }}</Button>
    </template>
    <Button v-else-if="invoice.remaining" @click="emit('collect')">
      <HandCoins />{{ $t('finance.action.collect') }}
    </Button>
  </div>
</template>
