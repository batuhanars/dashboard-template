<script setup lang="ts">
import { Building2 } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import CompanySheet from './components/CompanySheet.vue'
import { useCustomerColumns } from './components/useCustomerColumns'
import { useCustomersPage } from './components/useCustomersPage'
import type { CompanyDraft } from './customers'
import { useCrmStore } from './store'

const { t } = useI18n()
const router = useRouter()
const store = useCrmStore()
const { segment, search, sorting, pageIndex, counts, pageCount, rows } = useCustomersPage()
const columns = useCustomerColumns()
const adding = ref(false)

const tabs = computed(() =>
  counts.value.map((item) => ({
    ...item,
    label: item.value === 'all' ? t('common.all') : t(`crm.segment.${item.value}`),
  })),
)

function add(draft: CompanyDraft) {
  const id = store.addCompany(draft)
  adding.value = false
  toast.success(t('crm.toast.companyAdded'))
  router.push({ name: 'crm-customer', params: { id } })
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('crm.nav.customers') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('crm.customer.subtitle') }}</p>
      </div>
      <Button @click="adding = true"><Building2 />{{ $t('crm.customer.new') }}</Button>
    </div>
    <FolderTabs v-model="segment" :items="tabs">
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
    <CompanySheet v-model:open="adding" :initial="null" @save="add" />
  </div>
</template>
