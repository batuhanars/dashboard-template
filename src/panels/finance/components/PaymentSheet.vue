<script setup lang="ts">
import type { InvoiceSummary, Payment } from '../invoices'
import PaymentForm from './PaymentForm.vue'

defineProps<{ invoice: InvoiceSummary }>()
const emit = defineEmits<{ save: [payment: Omit<Payment, 'id'>] }>()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <SheetTitle>{{ $t('finance.action.collect') }}</SheetTitle>
        <SheetDescription>{{ invoice.no }} · {{ invoice.contact.name }}</SheetDescription>
      </SheetHeader>
      <PaymentForm :invoice="invoice" @save="emit('save', $event)" @cancel="open = false" />
    </SheetContent>
  </Sheet>
</template>
