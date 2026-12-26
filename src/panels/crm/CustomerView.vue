<script setup lang="ts">
import { Building2, Layers, Mail, Pencil, Phone, Plus, Target, Trophy, User } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { formatCurrency, formatDate, formatShare } from '@/lib/format'
import CompanySheet from './components/CompanySheet.vue'
import CustomerDeals from './components/CustomerDeals.vue'
import DealSheet from './components/DealSheet.vue'
import QuoteList from './components/QuoteList.vue'
import { useDealEditor } from './components/useDealEditor'
import { segmentTone, type CompanyDraft } from './customers'
import { useCrmStore } from './store'

const QUOTE_COUNT = 5

const { t } = useI18n()
const route = useRoute()
const store = useCrmStore()
const editor = useDealEditor()
const editing = ref(false)

const customer = computed(() => store.customers.find(({ id }) => id === route.params.id))
const quotes = computed(() => {
  const ids = new Set(customer.value?.deals.map(({ id }) => id))
  return store.quotes.filter(({ dealId }) => ids.has(dealId))
})
const contact = computed(() => {
  const { name, phone, email } = customer.value?.contact ?? { name: '', phone: '', email: '' }
  return [
    { key: 'person', icon: User, text: name },
    { key: 'phone', icon: Phone, text: phone, href: `tel:${phone.replace(/[^\d+]/g, '')}` },
    { key: 'email', icon: Mail, text: email, href: `mailto:${email}` },
  ]
    .filter(({ text }) => text)
    .map((item) => ({ ...item, label: t(`crm.customer.${item.key}`) }))
})
const formatWhole = (value: number) => formatCurrency(Math.round(value))

function save(draft: CompanyDraft) {
  if (!customer.value) return
  store.updateCompany(customer.value.id, draft)
  editing.value = false
  toast.success(t('crm.toast.companyUpdated'))
}
</script>

<template>
  <div v-if="customer" class="space-y-5">
    <header>
      <BackLink to="crm-customers">{{ $t('crm.customer.back') }}</BackLink>
      <div class="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div class="flex flex-wrap items-center gap-2.5">
            <h1 class="text-xl font-bold tracking-tight">{{ customer.name }}</h1>
            <StatusBadge :tone="segmentTone[customer.segment]">
              {{ $t(`crm.segment.${customer.segment}`) }}
            </StatusBadge>
          </div>
          <p class="text-muted-foreground mt-0.5 text-sm">
            {{ $t(`crm.sector.${customer.sector}`) }}
          </p>
        </div>
        <div class="flex gap-2">
          <Button variant="outline" @click="editing = true">
            <Pencil />{{ $t('crm.action.edit') }}
          </Button>
          <Button @click="editor.create({ companyId: customer.id })">
            <Plus />{{ $t('crm.form.new') }}
          </Button>
        </div>
      </div>
    </header>
    <div :key="customer.id" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        :label="$t('crm.customer.open')"
        :value="customer.openValue"
        :format="formatWhole"
        :icon="Layers"
      />
      <StatCard
        :label="$t('crm.customer.won')"
        :value="customer.wonValue"
        :format="formatWhole"
        :icon="Trophy"
      />
      <StatCard
        :label="$t('crm.customer.winRate')"
        :value="customer.winRate === null ? '—' : formatShare(customer.winRate)"
        :icon="Target"
      />
      <StatCard
        :label="$t('crm.customer.lastWin')"
        :value="formatDate(customer.lastWin)"
        :icon="Building2"
      />
    </div>
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <CustomerDeals :deals="customer.deals" @edit="editor.edit" />
      <div class="space-y-5">
        <PanelCard :title="$t('crm.customer.contact')"><DetailList :items="contact" /></PanelCard>
        <QuoteList
          :title="$t('crm.customer.lastQuotes')"
          :quotes="quotes.slice(0, QUOTE_COUNT)"
          :empty-text="$t('crm.customer.noQuotes')"
        />
      </div>
    </div>
    <DealSheet :editor="editor" />
    <CompanySheet v-model:open="editing" :initial="customer" @save="save" />
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="Building2"
      :title="$t('crm.customer.notFound')"
      :description="$t('crm.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'crm-customers' }">{{ $t('crm.customer.back') }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
