<script setup lang="ts">
import { AlarmClock, ArrowUpFromLine, HandCoins, Plus, Scale } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { formatCurrency } from '@/lib/format'
import ContactSheet from './components/ContactSheet.vue'
import { useAccountColumns } from './components/useAccountColumns'
import { useAccountsPage, type AccountFilter } from './components/useAccountsPage'
import type { ContactDraft } from './contacts'
import { useFinanceStore } from './store'

const { t } = useI18n()
const router = useRouter()
const store = useFinanceStore()
const { filter, search, sorting, pageIndex, counts, kpis, pageCount, rows } = useAccountsPage()
const columns = useAccountColumns()
const adding = ref(false)

const tabLabels: Record<AccountFilter, string> = {
  all: 'common.all',
  customer: 'finance.account.kinds.customer',
  supplier: 'finance.account.kinds.supplier',
  open: 'finance.account.open',
}
const tabs = computed(() =>
  counts.value.map((item) => ({ ...item, label: t(tabLabels[item.value]) })),
)
const cards = computed(() => [
  { key: 'receivable', icon: HandCoins, value: kpis.value.receivable },
  { key: 'payable', icon: ArrowUpFromLine, value: kpis.value.payable },
  { key: 'net', icon: Scale, value: kpis.value.net },
  { key: 'overdue', icon: AlarmClock, value: kpis.value.overdue },
])
const formatWhole = (value: number) => formatCurrency(Math.round(value))

function add(draft: ContactDraft) {
  const id = store.addContact(draft)
  adding.value = false
  toast.success(t('finance.toast.contactSaved'))
  router.push({ name: 'finance-account', params: { id } })
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('finance.nav.accounts') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('finance.account.subtitle') }}</p>
      </div>
      <Button @click="adding = true"><Plus />{{ $t('finance.account.new') }}</Button>
    </div>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        v-for="card in cards"
        :key="card.key"
        :label="$t(`finance.account.kpi.${card.key}`)"
        :value="card.value"
        :format="formatWhole"
        :icon="card.icon"
      />
    </div>
    <FolderTabs v-model="filter" :items="tabs">
      <DataTable
        :columns="columns"
        :data="rows"
        :page-count="pageCount"
        :page-index="pageIndex"
        :initial-filter="search"
        @update:global-filter="search = $event"
        @update:sorting="sorting = $event"
        @update:pagination="pageIndex = $event.pageIndex"
      />
    </FolderTabs>
    <ContactSheet v-model:open="adding" :initial="null" @save="add" />
  </div>
</template>
