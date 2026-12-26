<script setup lang="ts">
import PageHeading from './components/PageHeading.vue'
import { usePageColumns } from './components/usePageColumns'
import { usePagesTable } from './components/usePagesTable'

const { t } = useI18n()
const { filter, search, sorting, pageIndex, counts, pageCount, rows } = usePagesTable()
const columns = usePageColumns()
const tabs = computed(() =>
  counts.value.map((item) => ({ ...item, label: t(`analytics.pages.tab.${item.value}`) })),
)
</script>

<template>
  <div class="space-y-5">
    <PageHeading :title="$t('analytics.nav.pages')" :subtitle="$t('analytics.pages.subtitle')" />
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
  </div>
</template>
