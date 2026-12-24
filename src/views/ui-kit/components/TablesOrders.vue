<script setup lang="ts">
import { useOrdersTable } from './useOrdersTable'

const { search, sorting, pagination, pageCount, rows, columns } = useOrdersTable()

const selectedCount = ref(0)
</script>

<template>
  <DataTable
    :columns="columns"
    :data="rows"
    :page-count="pageCount"
    enable-row-selection
    @update:global-filter="search = $event"
    @update:sorting="sorting = $event"
    @update:pagination="pagination = $event"
    @row-selection-change="selectedCount = $event.length"
  >
    <template #toolbar>
      <StatusBadge v-if="selectedCount" tone="info" :dot="false">
        {{ $t('users.list.selected', { count: selectedCount }) }}
      </StatusBadge>
    </template>
  </DataTable>
</template>
