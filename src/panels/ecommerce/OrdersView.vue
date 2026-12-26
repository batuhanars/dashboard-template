<script setup lang="ts">
import { useOrderColumns } from './components/useOrderColumns'
import { useOrdersPage } from './components/useOrdersPage'

const { t } = useI18n()
const { status, range, search, sorting, pageIndex, counts, pageCount, rows } = useOrdersPage()
const columns = useOrderColumns()

const tabs = computed(() =>
  counts.value.map(({ value, count }) => ({
    value,
    count,
    label: value === 'all' ? t('common.all') : t(`ecommerce.status.${value}`),
  })),
)
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-xl font-bold tracking-tight">{{ $t('ecommerce.nav.orders') }}</h1>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('ecommerce.order.subtitle') }}</p>
    </div>
    <FolderTabs v-model="status" :items="tabs">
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
          <DateRangePicker
            v-model="range"
            clearable
            class="w-full sm:ml-auto sm:w-64"
            align="end"
            :placeholder="$t('ecommerce.order.anyDate')"
          />
        </template>
      </DataTable>
    </FolderTabs>
  </div>
</template>
