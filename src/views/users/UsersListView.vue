<script setup lang="ts">
import type { UserStatus } from '@/types/api'
import { useUsersColumns } from './components/useUsersColumns'
import UsersFilterBar from './components/UsersFilterBar.vue'
import UsersBulkActionBar from './components/UsersBulkActionBar.vue'

const STATUS_TABS: (UserStatus | 'all')[] = ['all', 'active', 'pending', 'inactive']

const { t } = useI18n()
const {
  filterRole,
  filterStatus,
  range,
  search,
  sorting,
  pageIndex,
  selectedRows,
  data,
  isPending,
  pageCount,
  bulkRemoveMutation,
  bulkDeactivateMutation,
  handleDelete,
  handleBulkRemove,
  handleBulkDeactivate,
} = useUsersList()

const columns = useUsersColumns(handleDelete)
const tabs = computed(() =>
  STATUS_TABS.map((value) => ({
    value,
    label: value === 'all' ? t('common.all') : t(`users.statuses.${value}`),
  })),
)
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-xl font-bold tracking-tight">{{ $t('users.list.title') }}</h1>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('users.list.subtitle') }}</p>
    </div>

    <Transition name="fade">
      <UsersBulkActionBar
        v-if="selectedRows.length > 0"
        :count="selectedRows.length"
        :bulk-deactivate-pending="bulkDeactivateMutation.isPending.value"
        :bulk-remove-pending="bulkRemoveMutation.isPending.value"
        @bulk-deactivate="handleBulkDeactivate"
        @bulk-remove="handleBulkRemove"
      />
    </Transition>

    <FolderTabs v-model="filterStatus" :items="tabs">
      <DataTable
        :columns="columns"
        :data="data?.data ?? []"
        :loading="isPending"
        :page-count="pageCount"
        :page-index="pageIndex"
        :initial-filter="search"
        enable-row-selection
        @update:pagination="pageIndex = $event.pageIndex"
        @update:sorting="sorting = $event"
        @update:global-filter="search = $event"
        @row-selection-change="selectedRows = $event"
      >
        <template #toolbar>
          <UsersFilterBar v-model:role="filterRole" v-model:range="range" />
        </template>
      </DataTable>
    </FolderTabs>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
