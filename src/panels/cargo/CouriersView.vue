<script setup lang="ts">
import { House, PackageCheck, Target, Truck } from 'lucide-vue-next'
import { formatShare } from '@/lib/format'
import BranchSelect from './components/BranchSelect.vue'
import { useCourierColumns } from './components/useCourierColumns'
import { useCouriersPage } from './components/useCouriersPage'

const { t } = useI18n()
const page = useCouriersPage()
const { filter, branch, search, sorting, pageIndex, kpis, counts, pageCount, rows } = page
const columns = useCourierColumns()

const tabs = computed(() =>
  counts.value.map(({ value, count }) => ({
    value,
    count,
    label: value === 'all' ? t('common.all') : t(`cargo.courier.tab.${value}`),
  })),
)
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-xl font-bold tracking-tight">{{ $t('cargo.nav.couriers') }}</h1>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('cargo.courier.subtitle') }}</p>
    </div>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard :label="$t('cargo.courier.kpi.busy')" :value="kpis.busy" :icon="Truck" />
      <StatCard :label="$t('cargo.courier.kpi.pending')" :value="kpis.pending" :icon="House" />
      <StatCard
        :label="$t('cargo.courier.kpi.delivered')"
        :value="kpis.delivered"
        :icon="PackageCheck"
      />
      <StatCard
        :label="$t('cargo.courier.kpi.success')"
        :value="kpis.success"
        :format="formatShare"
        :icon="Target"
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
      >
        <template #toolbar>
          <BranchSelect v-model="branch" class="w-full sm:ml-auto sm:w-56" />
        </template>
      </DataTable>
    </FolderTabs>
  </div>
</template>
