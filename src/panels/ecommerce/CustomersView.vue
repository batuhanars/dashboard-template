<script setup lang="ts">
import { turkeyProvinces } from '@/lib/turkey-provinces'
import { useCustomerColumns } from './components/useCustomerColumns'
import { useCustomersPage } from './components/useCustomersPage'

const { t } = useI18n()
const { segment, province, search, sorting, pageIndex, counts, pageCount, rows } =
  useCustomersPage()
const columns = useCustomerColumns()

const tabs = computed(() =>
  counts.value.map((item) => ({
    ...item,
    label: item.value === 'all' ? t('common.all') : t(`ecommerce.segment.${item.value}`),
  })),
)
const provinces = turkeyProvinces.map(({ plate, name }) => ({
  value: plate,
  label: name,
  hint: String(plate).padStart(2, '0'),
}))
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-xl font-bold tracking-tight">{{ $t('ecommerce.nav.customers') }}</h1>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('ecommerce.customer.subtitle') }}</p>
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
      >
        <template #toolbar>
          <SearchSelect
            v-model="province"
            :items="provinces"
            clearable
            class="w-full sm:ml-auto sm:w-56"
            :placeholder="$t('ecommerce.customer.allProvinces')"
          />
        </template>
      </DataTable>
    </FolderTabs>
  </div>
</template>
