<script setup lang="ts">
import { SERVICES, type InvoiceDraft, type Service } from '../invoices'
import { useFinanceStore } from '../store'

const props = defineProps<{ initial: InvoiceDraft }>()
const emit = defineEmits<{ save: [draft: InvoiceDraft]; cancel: [] }>()

const { t } = useI18n()
const store = useFinanceStore()

const items = useDocumentLines<Service>(props.initial, 'development')
const contactId = ref<string | null>(props.initial.contactId || null)
const issueDate = ref<string | null>(props.initial.issueDate)
const dueDate = ref<string | null>(props.initial.dueDate)
const note = ref(props.initial.note)
const submitted = ref(false)
const contactMissing = computed(() => submitted.value && !contactId.value)

// Vade, düzenleme tarihinden önce olamaz
watch(issueDate, (date) => {
  if (date && dueDate.value && dueDate.value < date) dueDate.value = date
})

const contacts = computed(() =>
  store.customers.map(({ id, name, person }) => ({ value: id, label: name, hint: person })),
)
const services = computed(() =>
  SERVICES.map((value) => ({ value, label: t(`finance.service.${value}`) })),
)

function submit() {
  submitted.value = true
  if (!items.validate() || !contactId.value || !issueDate.value || !dueDate.value) return
  emit('save', {
    ...items.values.value,
    contactId: contactId.value,
    issueDate: issueDate.value,
    dueDate: dueDate.value,
    note: note.value.trim(),
  })
}
</script>

<template>
  <form
    class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]"
    novalidate
    @submit.prevent="submit"
  >
    <PanelCard content-class="space-y-6">
      <div class="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_11rem_11rem]">
        <div class="space-y-1.5 sm:col-span-2 xl:col-span-1">
          <Label for="invoice-contact">{{ $t('finance.invoice.customer') }}</Label>
          <SearchSelect
            id="invoice-contact"
            v-model="contactId"
            :items="contacts"
            :invalid="contactMissing"
            :placeholder="$t('finance.invoice.pickCustomer')"
          />
          <p v-if="contactMissing" class="text-destructive text-xs">
            {{ $t('validation.required') }}
          </p>
        </div>
        <div class="space-y-1.5">
          <Label for="invoice-issue">{{ $t('finance.invoice.issueDate') }}</Label>
          <DatePicker id="invoice-issue" v-model="issueDate" />
        </div>
        <div class="space-y-1.5">
          <Label for="invoice-due">{{ $t('finance.invoice.dueDate') }}</Label>
          <DatePicker id="invoice-due" v-model="dueDate" :min="issueDate ?? undefined" />
        </div>
      </div>
      <LineItemsEditor :form="items" :options="services" />
      <div class="space-y-1.5">
        <Label for="invoice-note">{{ $t('document.note') }}</Label>
        <TextArea
          id="invoice-note"
          v-model="note"
          rows="3"
          :placeholder="$t('finance.invoice.notePlaceholder')"
        />
      </div>
    </PanelCard>
    <DocumentSummary :form="items" @cancel="emit('cancel')" />
  </form>
</template>
