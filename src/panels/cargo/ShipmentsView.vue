<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import BranchSelect from './components/BranchSelect.vue'
import NewShipmentSheet from './components/NewShipmentSheet.vue'
import { useShipmentColumns } from './components/useShipmentColumns'
import { useShipmentsPage, type ShipmentFilter } from './components/useShipmentsPage'

const { t } = useI18n()
const { filter, search, range, branch, sorting, pageIndex, counts, pageCount, rows } =
  useShipmentsPage()
const columns = useShipmentColumns()
const creating = ref(false)

function labelOf(value: ShipmentFilter): string {
  if (value === 'all') return t('common.all')
  return value === 'late' ? t('cargo.shipment.late') : t(`cargo.status.${value}`)
}
const tabs = computed(() => counts.value.map((item) => ({ ...item, label: labelOf(item.value) })))
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('cargo.nav.shipments') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('cargo.shipment.subtitle') }}</p>
      </div>
      <Button @click="creating = true"><Plus />{{ $t('cargo.shipment.new') }}</Button>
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
          <BranchSelect v-model="branch" class="w-full sm:ml-auto sm:w-52" />
          <DateRangePicker
            v-model="range"
            clearable
            class="w-full sm:w-64"
            align="end"
            :placeholder="$t('cargo.shipment.anyDate')"
          />
        </template>
      </DataTable>
    </FolderTabs>
    <NewShipmentSheet v-model:open="creating" />
  </div>
</template>
