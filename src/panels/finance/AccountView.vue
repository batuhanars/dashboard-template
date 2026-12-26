<script setup lang="ts">
import {
  AlarmClock,
  FileText,
  HandCoins,
  Mail,
  Pencil,
  Phone,
  Plus,
  Printer,
  Scale,
  User,
  UserX,
} from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { formatCurrency } from '@/lib/format'
import AccountStatement from './components/AccountStatement.vue'
import ContactSheet from './components/ContactSheet.vue'
import ExpenseSheet from './components/ExpenseSheet.vue'
import { useExpenseEditor } from './components/useExpenseEditor'
import type { ContactDraft } from './contacts'
import { useFinanceStore } from './store'

const { t } = useI18n()
const route = useRoute()
const store = useFinanceStore()
const expenseEditor = useExpenseEditor()
const editing = ref(false)

const account = computed(() => store.accounts.find(({ id }) => id === route.params.id))
const cards = computed(() => {
  if (!account.value) return []
  const { kind, entries, balance, overdue } = account.value
  const debit = entries.reduce((sum, entry) => sum + entry.debit, 0)
  const credit = entries.reduce((sum, entry) => sum + entry.credit, 0)
  const [billed, settled] = kind === 'customer' ? [debit, credit] : [credit, debit]
  return [
    { key: 'billed', icon: FileText, value: billed, label: t(`finance.account.billed.${kind}`) },
    {
      key: 'settled',
      icon: HandCoins,
      value: settled,
      label: t(`finance.account.settled.${kind}`),
    },
    {
      key: 'balance',
      icon: Scale,
      value: Math.abs(balance),
      label: balance
        ? t(`finance.account.side.${balance < 0 ? 'payable' : 'receivable'}`)
        : t('finance.account.balance'),
    },
    { key: 'overdue', icon: AlarmClock, value: overdue, label: t('finance.account.overdue') },
  ]
})
const contact = computed(() => {
  const { person = '', phone = '', email = '' } = account.value ?? {}
  return [
    { key: 'person', icon: User, text: person },
    { key: 'phone', icon: Phone, text: phone, href: `tel:${phone.replace(/[^\d+]/g, '')}` },
    { key: 'email', icon: Mail, text: email, href: `mailto:${email}` },
  ]
    .filter(({ text }) => text)
    .map((item) => ({ ...item, label: t(`finance.contact.${item.key}`) }))
})
const formatWhole = (value: number) => formatCurrency(Math.round(value))
const print = () => window.print()

function save(draft: ContactDraft) {
  if (!account.value) return
  store.updateContact(account.value.id, draft)
  editing.value = false
  toast.success(t('finance.toast.contactSaved'))
}
</script>

<template>
  <div v-if="account" class="space-y-5">
    <header class="print:hidden">
      <BackLink to="finance-accounts">{{ $t('finance.account.back') }}</BackLink>
      <div class="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-xl font-bold tracking-tight">{{ account.name }}</h1>
          <p class="text-muted-foreground mt-0.5 text-sm">
            {{ $t(`finance.account.kind.${account.kind}`) }}
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="icon"
            :aria-label="$t('finance.account.print')"
            :data-tip="$t('finance.account.print')"
            @click="print"
          >
            <Printer />
          </Button>
          <Button variant="outline" @click="editing = true">
            <Pencil />{{ $t('finance.action.edit') }}
          </Button>
          <Button v-if="account.kind === 'customer'" as-child>
            <RouterLink :to="{ name: 'finance-invoice-new', query: { contact: account.id } }">
              <Plus />{{ $t('finance.invoice.new') }}
            </RouterLink>
          </Button>
          <Button v-else @click="expenseEditor.create(account.id)">
            <Plus />{{ $t('finance.expense.new') }}
          </Button>
        </div>
      </div>
    </header>
    <div :key="account.id" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 print:hidden">
      <StatCard
        v-for="card in cards"
        :key="card.key"
        :label="card.label"
        :value="card.value"
        :format="formatWhole"
        :icon="card.icon"
      />
    </div>
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] print:block">
      <AccountStatement :key="account.id" :account="account" />
      <PanelCard :title="$t('finance.contact.info')" class="print:hidden">
        <DetailList :items="contact" />
      </PanelCard>
    </div>
    <ContactSheet v-model:open="editing" :initial="account" @save="save" />
    <ExpenseSheet :editor="expenseEditor" />
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="UserX"
      :title="$t('finance.account.notFound')"
      :description="$t('finance.account.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'finance-accounts' }">{{ $t('finance.account.back') }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
