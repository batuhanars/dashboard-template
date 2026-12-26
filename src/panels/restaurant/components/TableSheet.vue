<script setup lang="ts">
import type { TableSummary } from '../floor'
import { minutesBetween, type Payment } from '../orders'
import { useRestaurantStore } from '../store'
import TableBill from './TableBill.vue'
import { useTableActions } from './useTableActions'

/** Dolu masanın hesabı. */
const props = defineProps<{ table: TableSummary | undefined }>()
const emit = defineEmits<{ addOrder: [tableId: string] }>()
const open = defineModel<boolean>('open', { required: true })

const store = useRestaurantStore()
const actions = useTableActions()
const freeTables = computed(() => store.floor.filter(({ state }) => state === 'free'))

function pay(payment: Payment) {
  if (props.table) actions.pay(props.table, payment)
  open.value = false
}
function move(target: TableSummary) {
  if (props.table) actions.move(props.table, target)
  open.value = false
}
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full gap-0 sm:max-w-md">
      <template v-if="table">
        <SheetHeader>
          <SheetTitle>{{ $t('restaurant.tableNo', { no: table.no }) }}</SheetTitle>
          <SheetDescription>
            {{ $t(`restaurant.tableState.${table.state}`) }}
            <template v-if="table.since">
              ·
              {{
                $t('restaurant.table.openFor', { count: minutesBetween(table.since, store.now) })
              }}
            </template>
          </SheetDescription>
        </SheetHeader>
        <TableBill
          :key="table.id"
          :table="table"
          :free-tables="freeTables"
          @add-order="emit('addOrder', table.id)"
          @move="move"
          @pay="pay"
        />
      </template>
    </SheetContent>
  </Sheet>
</template>
