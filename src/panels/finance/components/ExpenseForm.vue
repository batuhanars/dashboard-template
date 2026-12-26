<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
import { decimalText, parseDecimal } from '@/lib/decimal'
import { formatDecimal } from '@/lib/format'
import { EXPENSE_CATEGORIES, type ExpenseCategory, type ExpenseDraft } from '../expenses'
import { useFinanceStore } from '../store'

const props = defineProps<{ initial: ExpenseDraft; removable: boolean }>()
const emit = defineEmits<{ save: [draft: ExpenseDraft]; remove: []; cancel: [] }>()

const { t } = useI18n()
const store = useFinanceStore()

const title = ref(props.initial.title)
const category = ref<ExpenseCategory>(props.initial.category)
const supplierId = ref(props.initial.supplierId)
const amountText = ref(props.initial.amount ? decimalText(props.initial.amount) : '')
const date = ref<string | null>(props.initial.date)
const dueDate = ref<string | null>(props.initial.dueDate)
const isPaid = ref(!!props.initial.paidAt)
const paidAt = ref<string | null>(props.initial.paidAt ?? store.today)

// Son ödeme günü belge tarihinden önce olamaz
watch(date, (value) => {
  if (value && dueDate.value && dueDate.value < value) dueDate.value = value
})

const suppliers = computed(() =>
  store.suppliers.map(({ id, name, person }) => ({ value: id, label: name, hint: person })),
)
const submitted = ref(false)
const amount = computed(() => parseDecimal(amountText.value) ?? 0)
const errors = computed(() => ({
  title: submitted.value && !title.value.trim() ? t('validation.required') : '',
  amount: submitted.value && !amount.value ? t('finance.payment.invalidAmount') : '',
}))

function submit() {
  submitted.value = true
  if (errors.value.title || errors.value.amount || !date.value || !dueDate.value) return
  emit('save', {
    title: title.value.trim(),
    category: category.value,
    supplierId: supplierId.value,
    amount: amount.value,
    date: date.value,
    dueDate: dueDate.value,
    paidAt: isPaid.value ? paidAt.value : null,
  })
}
</script>

<template>
  <form class="min-h-0 flex-1 overflow-y-auto" novalidate @submit.prevent="submit">
    <div class="space-y-4 px-4 pb-2">
      <div class="space-y-1.5">
        <Label for="expense-title">{{ $t('finance.expense.title') }}</Label>
        <Input
          id="expense-title"
          v-model="title"
          :placeholder="$t('finance.expense.titlePlaceholder')"
          :aria-invalid="!!errors.title"
        />
        <p v-if="errors.title" class="text-destructive text-xs">{{ errors.title }}</p>
      </div>
      <div class="space-y-1.5">
        <Label for="expense-supplier">{{ $t('finance.expense.supplierOptional') }}</Label>
        <SearchSelect
          id="expense-supplier"
          v-model="supplierId"
          clearable
          :items="suppliers"
          :placeholder="$t('finance.expense.pickSupplier')"
        />
      </div>
      <div class="grid grid-cols-2 items-start gap-3">
        <div class="space-y-1.5">
          <Label for="expense-category">{{ $t('finance.expense.category') }}</Label>
          <Select v-model="category">
            <SelectTrigger id="expense-category" class="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem v-for="item in EXPENSE_CATEGORIES" :key="item" :value="item">
                {{ $t(`finance.category.${item}`) }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="space-y-1.5">
          <Label for="expense-amount">{{ $t('finance.expense.amountField') }}</Label>
          <Input
            id="expense-amount"
            v-model="amountText"
            inputmode="decimal"
            :placeholder="formatDecimal(0, 2)"
            :aria-invalid="!!errors.amount"
          />
          <p v-if="errors.amount" class="text-destructive text-xs">{{ errors.amount }}</p>
        </div>
      </div>
      <div class="grid grid-cols-2 items-start gap-3">
        <div class="space-y-1.5">
          <Label for="expense-date">{{ $t('finance.expense.date') }}</Label>
          <DatePicker id="expense-date" v-model="date" class="w-full" />
        </div>
        <div class="space-y-1.5">
          <Label for="expense-due">{{ $t('finance.expense.dueDate') }}</Label>
          <DatePicker id="expense-due" v-model="dueDate" class="w-full" :min="date ?? undefined" />
        </div>
      </div>
      <div class="flex items-center justify-between gap-3">
        <Label for="expense-paid">{{ $t('finance.expense.isPaid') }}</Label>
        <Switch id="expense-paid" v-model="isPaid" />
      </div>
      <div v-if="isPaid" class="space-y-1.5">
        <Label for="expense-paid-at">{{ $t('finance.expense.paidAt') }}</Label>
        <DatePicker id="expense-paid-at" v-model="paidAt" class="w-full" :max="store.today" />
      </div>
    </div>
    <div class="flex gap-2 p-4">
      <Button
        v-if="removable"
        type="button"
        variant="outline"
        size="icon"
        :aria-label="$t('finance.expense.remove')"
        :data-tip="$t('finance.expense.remove')"
        @click="emit('remove')"
      >
        <Trash2 />
      </Button>
      <Button type="button" variant="outline" class="ml-auto" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('common.save') }}</Button>
    </div>
  </form>
</template>
