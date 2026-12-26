<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import type { TableSummary } from '../floor'
import { minutesBetween } from '../orders'
import { useRestaurantStore } from '../store'

/** Kuşbakışı masa: sandalye sayısı kadar çizgi, rengi durumuna göre. */
const props = defineProps<{ table: TableSummary }>()
defineEmits<{ select: [] }>()

const store = useRestaurantStore()
const stateClass = {
  free: 'bg-card border-dashed hover:border-primary/60',
  waiting: 'bg-warning/10 border-warning/50 hover:border-warning',
  eating: 'bg-info/10 border-info/50 hover:border-info',
}
const chairClass = {
  free: 'bg-muted-foreground/25',
  waiting: 'bg-warning/50',
  eating: 'bg-info/50',
}
/** Sandalyeler masanın iki yanına paylaşılır. */
const chairsPerSide = computed(() => props.table.seats / 2)
const minutes = computed(() =>
  props.table.since ? minutesBetween(props.table.since, store.now) : 0,
)
</script>

<template>
  <button
    type="button"
    class="group focus-visible:ring-ring/50 rounded-xl outline-none focus-visible:ring-3"
    :class="table.seats > 4 && 'col-span-2'"
    :aria-label="
      $t('restaurant.table.open', {
        no: table.no,
        state: $t(`restaurant.tableState.${table.state}`),
      })
    "
    @click="$emit('select')"
  >
    <span class="flex justify-center gap-3 pb-1" aria-hidden="true">
      <span
        v-for="chair in chairsPerSide"
        :key="chair"
        class="h-1.5 w-7 rounded-full transition-colors"
        :class="chairClass[table.state]"
      />
    </span>
    <span
      class="flex h-24 flex-col items-center justify-center rounded-lg border-2 px-2 text-center transition-colors"
      :class="stateClass[table.state]"
    >
      <span class="text-lg leading-tight font-bold tabular-nums">{{ table.no }}</span>
      <template v-if="table.state === 'free'">
        <span class="text-muted-foreground text-xs">
          {{ $t('restaurant.seats', { count: table.seats }) }}
        </span>
      </template>
      <template v-else>
        <span class="text-sm font-semibold tabular-nums">{{ formatCurrency(table.total) }}</span>
        <span class="text-muted-foreground text-xs tabular-nums">
          {{ $t('restaurant.minutes', { count: minutes }) }}
        </span>
      </template>
    </span>
    <span class="flex justify-center gap-3 pt-1" aria-hidden="true">
      <span
        v-for="chair in chairsPerSide"
        :key="chair"
        class="h-1.5 w-7 rounded-full transition-colors"
        :class="chairClass[table.state]"
      />
    </span>
  </button>
</template>
