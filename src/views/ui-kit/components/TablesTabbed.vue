<script setup lang="ts">
import { useOrdersTable, type OrderStatusFilter } from './useOrdersTable'

const { t } = useI18n()

const status = ref<OrderStatusFilter>('all')
const { search, sorting, pagination, pageCount, rows, columns, statusCounts } =
  useOrdersTable(status)

const tabs = computed(() =>
  statusCounts.value.map(({ value, count }) => ({
    value,
    count,
    label: value === 'all' ? t('uiKit.tables.all') : t(`dashboard.txStatus.${value}`),
  })),
)

watch(status, () => {
  pagination.value = { ...pagination.value, pageIndex: 0 }
})
</script>

<template>
  <FolderTabs v-model="status" :items="tabs">
    <DataTable
      :columns="columns"
      :data="rows"
      :page-count="pageCount"
      :page-index="pagination.pageIndex"
      @update:global-filter="search = $event"
      @update:sorting="sorting = $event"
      @update:pagination="pagination = $event"
    />
  </FolderTabs>
</template>
