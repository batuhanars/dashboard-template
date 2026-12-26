<script setup lang="ts">
import { FileX, Mail, Phone, User } from 'lucide-vue-next'
import InvoiceActions from './components/InvoiceActions.vue'
import InvoiceDocument from './components/InvoiceDocument.vue'
import InvoicePayments from './components/InvoicePayments.vue'
import InvoiceStateBadge from './components/InvoiceStateBadge.vue'
import PaymentSheet from './components/PaymentSheet.vue'
import { useInvoiceActions } from './components/useInvoiceActions'
import type { Payment } from './invoices'
import { useFinanceStore } from './store'

const { t } = useI18n()
const route = useRoute()
const store = useFinanceStore()
const { collect } = useInvoiceActions()
const collecting = ref(false)

const invoice = computed(() => store.findInvoice(String(route.params.no)))
const contact = computed(() => {
  const { person = '', phone = '', email = '' } = invoice.value?.contact ?? {}
  return [
    { key: 'person', icon: User, text: person },
    { key: 'phone', icon: Phone, text: phone, href: `tel:${phone.replace(/[^\d+]/g, '')}` },
    { key: 'email', icon: Mail, text: email, href: `mailto:${email}` },
  ].map((item) => ({ ...item, label: t(`finance.contact.${item.key}`) }))
})

function save(payment: Omit<Payment, 'id'>) {
  if (!invoice.value) return
  collect(invoice.value, payment)
  collecting.value = false
}
</script>

<template>
  <div v-if="invoice" class="space-y-5">
    <header class="print:hidden">
      <BackLink to="finance-invoices">{{ $t('finance.invoice.back') }}</BackLink>
      <div class="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div class="flex flex-wrap items-center gap-2.5">
            <h1 class="text-xl font-bold tracking-tight tabular-nums">{{ invoice.no }}</h1>
            <InvoiceStateBadge :state="invoice.state" />
            <span v-if="invoice.daysLate" class="text-destructive text-xs font-medium">
              {{ $t('finance.daysLate', { count: invoice.daysLate }) }}
            </span>
          </div>
          <RouterLink
            :to="{ name: 'finance-account', params: { id: invoice.contact.id } }"
            class="text-muted-foreground mt-0.5 block text-sm hover:underline"
          >
            {{ invoice.contact.name }}
          </RouterLink>
        </div>
        <InvoiceActions :invoice="invoice" @collect="collecting = true" />
      </div>
    </header>
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] print:block">
      <InvoiceDocument :invoice="invoice" />
      <div class="space-y-5 print:hidden">
        <InvoicePayments v-if="invoice.status === 'issued'" :invoice="invoice" />
        <PanelCard :title="$t('finance.contact.title')"><DetailList :items="contact" /></PanelCard>
      </div>
    </div>
    <PaymentSheet v-model:open="collecting" :invoice="invoice" @save="save" />
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="FileX"
      :title="$t('finance.invoice.notFound')"
      :description="$t('finance.invoice.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'finance-invoices' }">{{ $t('finance.invoice.back') }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
