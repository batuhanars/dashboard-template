<script setup lang="ts">
import { decimalText, parseDecimal } from '@/lib/decimal'
import { formatCurrency, formatDecimal } from '@/lib/format'
import { PAYMENT_METHODS, type InvoiceSummary, type Payment, type PaymentMethod } from '../invoices'
import { useFinanceStore } from '../store'

const props = defineProps<{ invoice: InvoiceSummary }>()
const emit = defineEmits<{ save: [payment: Omit<Payment, 'id'>]; cancel: [] }>()

const { t } = useI18n()
const store = useFinanceStore()

const text = ref(decimalText(props.invoice.remaining))
const date = ref<string | null>(store.today)
const method = ref<PaymentMethod>('transfer')

const submitted = ref(false)
const amount = computed(() => parseDecimal(text.value) ?? 0)
const error = computed(() => {
  if (!submitted.value) return ''
  if (!amount.value) return t('finance.payment.invalidAmount')
  const { remaining } = props.invoice
  return amount.value > remaining
    ? t('finance.payment.tooMuch', { amount: formatCurrency(remaining) })
    : ''
})

function submit() {
  submitted.value = true
  if (error.value || !date.value) return
  emit('save', { amount: amount.value, date: date.value, method: method.value })
}
</script>

<template>
  <form class="min-h-0 flex-1 overflow-y-auto" novalidate @submit.prevent="submit">
    <div class="space-y-4 px-4 pb-2">
      <div class="space-y-1.5">
        <Label for="payment-amount">{{ $t('finance.payment.amount') }}</Label>
        <Input
          id="payment-amount"
          v-model="text"
          inputmode="decimal"
          :placeholder="formatDecimal(0, 2)"
          :aria-invalid="!!error"
        />
        <p v-if="error" class="text-destructive text-xs">{{ error }}</p>
        <p v-else class="text-muted-foreground text-xs">
          {{ $t('finance.payment.hint', { amount: formatCurrency(invoice.remaining) }) }}
        </p>
      </div>
      <div class="space-y-1.5">
        <Label for="payment-date">{{ $t('finance.payment.date') }}</Label>
        <DatePicker id="payment-date" v-model="date" :min="invoice.issueDate" :max="store.today" />
      </div>
      <div class="space-y-1.5">
        <Label for="payment-method">{{ $t('finance.payment.method') }}</Label>
        <Select v-model="method">
          <SelectTrigger id="payment-method" class="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem v-for="item in PAYMENT_METHODS" :key="item" :value="item">
              {{ $t(`finance.method.${item}`) }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
    <div class="flex justify-end gap-2 p-4">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('common.save') }}</Button>
    </div>
  </form>
</template>
