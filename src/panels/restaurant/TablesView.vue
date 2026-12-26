<script setup lang="ts">
import { Armchair, CircleCheckBig, ReceiptText, UtensilsCrossed } from 'lucide-vue-next'
import { formatCurrency } from '@/lib/format'
import { toneBarClass } from '@/lib/tones'
import ClosedBills from './components/ClosedBills.vue'
import FloorTable from './components/FloorTable.vue'
import OrderSheet from './components/OrderSheet.vue'
import TableSheet from './components/TableSheet.vue'
import { useOrderEditor } from './components/useOrderEditor'
import { TABLE_STATES, tableTone, type TableSummary } from './floor'
import { useRestaurantStore } from './store'

const AREAS = ['hall', 'garden'] as const

const store = useRestaurantStore()
const editor = useOrderEditor()

const areas = computed(() =>
  AREAS.map((area) => ({ area, tables: store.floor.filter((table) => table.area === area) })),
)
const kpis = computed(() => {
  const free = store.floor.filter(({ state }) => state === 'free')
  return {
    occupied: `${store.floor.length - free.length} / ${store.floor.length}`,
    open: store.floor.reduce((sum, { total }) => sum + total, 0),
    seats: free.reduce((sum, { seats }) => sum + seats, 0),
    closed: store.bills.length,
  }
})

const selectedId = ref<string | null>(null)
const sheetOpen = ref(false)
const selected = computed(() => store.floor.find(({ id }) => id === selectedId.value))

function startOrder(tableId: string) {
  sheetOpen.value = false
  editor.create({ channel: 'dineIn', tableId })
}
function select({ id, state }: TableSummary) {
  if (state === 'free') return startOrder(id)
  selectedId.value = id
  sheetOpen.value = true
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('restaurant.nav.tables') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('restaurant.table.subtitle') }}</p>
      </div>
      <ul class="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <li v-for="state in TABLE_STATES" :key="state" class="flex items-center gap-1.5">
          <span class="size-2 rounded-full" :class="toneBarClass[tableTone[state]]" />
          {{ $t(`restaurant.tableState.${state}`) }}
        </li>
      </ul>
    </div>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        :label="$t('restaurant.table.kpi.occupied')"
        :value="kpis.occupied"
        :icon="UtensilsCrossed"
      />
      <StatCard
        :label="$t('restaurant.table.kpi.open')"
        :value="kpis.open"
        :format="formatCurrency"
        :icon="ReceiptText"
      />
      <StatCard :label="$t('restaurant.table.kpi.seats')" :value="kpis.seats" :icon="Armchair" />
      <StatCard
        :label="$t('restaurant.table.kpi.closed')"
        :value="kpis.closed"
        :icon="CircleCheckBig"
      />
    </div>
    <div class="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div class="space-y-5">
        <PanelCard
          v-for="{ area, tables } in areas"
          :key="area"
          :title="$t(`restaurant.area.${area}`)"
          :subtitle="$t('restaurant.table.plan', { count: tables.length })"
        >
          <div class="grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-4">
            <FloorTable
              v-for="table in tables"
              :key="table.id"
              :table="table"
              @select="select(table)"
            />
          </div>
        </PanelCard>
      </div>
      <ClosedBills />
    </div>
    <TableSheet v-model:open="sheetOpen" :table="selected" @add-order="startOrder" />
    <OrderSheet :editor="editor" />
  </div>
</template>
