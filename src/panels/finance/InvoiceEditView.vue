<script setup lang="ts">
import dayjs from 'dayjs'
import { FileX } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import InvoiceForm from './components/InvoiceForm.vue'
import { DUE_DAYS, type InvoiceDraft } from './invoices'
import { useFinanceStore } from './store'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const store = useFinanceStore()

const no = computed(() => (typeof route.params.no === 'string' ? route.params.no : null))
/** Yalnızca taslak düzenlenir; kesilmiş faturanın kopyası çıkarılır. */
const draft = computed<InvoiceDraft | null>(() => {
  if (no.value) {
    const invoice = store.findInvoice(no.value)
    return invoice?.status === 'draft' ? invoice : null
  }
  return {
    // Cari sayfasından gelindiyse müşteri seçili açılır
    contactId: store.customers.find(({ id }) => id === route.query.contact)?.id ?? '',
    issueDate: store.today,
    dueDate: dayjs(store.today).add(DUE_DAYS, 'day').format('YYYY-MM-DD'),
    lines: [],
    discount: 0,
    note: '',
  }
})

function save(values: InvoiceDraft) {
  if (no.value) store.updateInvoice(no.value, values)
  const saved = no.value ?? store.addInvoice(values)
  toast.success(t('finance.toast.saved', { no: saved }))
  // Kaydedilen formun adresi geçmişte kalmaz: geri tuşu listeye döner
  router.replace({ name: 'finance-invoice', params: { no: saved } })
}

const cancel = () =>
  router.push(
    no.value ? { name: 'finance-invoice', params: { no: no.value } } : { name: 'finance-invoices' },
  )
</script>

<template>
  <div v-if="draft" class="space-y-5">
    <header>
      <BackLink to="finance-invoices">{{ $t('finance.invoice.back') }}</BackLink>
      <h1 class="mt-3 text-xl font-bold tracking-tight">
        {{ no ? $t('finance.invoice.editTitle', { no }) : $t('finance.invoice.new') }}
      </h1>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('finance.invoice.formDesc') }}</p>
    </header>
    <InvoiceForm :key="no ?? 'new'" :initial="draft" @save="save" @cancel="cancel" />
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="FileX"
      :title="$t('finance.invoice.notEditable')"
      :description="$t('finance.invoice.notEditableDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'finance-invoices' }">{{ $t('finance.invoice.back') }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
