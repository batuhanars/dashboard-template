<script setup lang="ts">
import { Banknote, CreditCard, Minus, Plus } from 'lucide-vue-next'
import { formatCurrency } from '@/lib/format'
import type { TableSummary } from '../floor'
import { isOpenOrder, PAYMENTS, type Payment } from '../orders'
import OrderTimer from './OrderTimer.vue'

const props = defineProps<{ table: TableSummary; freeTables: readonly TableSummary[] }>()
const emit = defineEmits<{ addOrder: []; move: [target: TableSummary]; pay: [payment: Payment] }>()

const paymentIcon = { card: CreditCard, cash: Banknote }
const people = ref(Math.min(2, props.table.seats))
/** Kuruşlu paylar yukarı yuvarlanır ki toplam eksik kalmasın. */
const perPerson = computed(() => Math.ceil(props.table.total / people.value))

function moveTo(id: unknown) {
  const target = props.freeTables.find((table) => table.id === id)
  if (target) emit('move', target)
}
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <div class="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 pb-4">
      <section v-for="order in table.orders" :key="order.id">
        <header class="flex items-center justify-between gap-3">
          <h3 class="text-sm font-semibold tabular-nums">
            {{ $t('restaurant.table.orderNo', { no: order.no }) }}
          </h3>
          <span class="flex items-center gap-2">
            <span class="text-muted-foreground text-xs">
              {{ $t(`restaurant.status.${order.status}`) }}
            </span>
            <OrderTimer v-if="isOpenOrder(order)" :order="order" />
          </span>
        </header>
        <ul class="mt-2 space-y-1.5 text-sm">
          <li v-for="line in order.lines" :key="line.itemId" class="flex gap-2">
            <span class="w-6 shrink-0 font-semibold tabular-nums">{{ line.quantity }}×</span>
            <span class="min-w-0 flex-1">{{ line.name }}</span>
            <span class="tabular-nums">{{ formatCurrency(line.price * line.quantity) }}</span>
          </li>
        </ul>
      </section>
      <div class="flex flex-wrap items-end gap-2 border-t pt-4">
        <Button variant="outline" @click="emit('addOrder')">
          <Plus />{{ $t('restaurant.table.addOrder') }}
        </Button>
        <Select
          :model-value="undefined"
          :disabled="!freeTables.length"
          @update:model-value="moveTo"
        >
          <SelectTrigger class="min-w-0 flex-1" :aria-label="$t('restaurant.table.moveTo')">
            <SelectValue
              :placeholder="
                $t(freeTables.length ? 'restaurant.table.moveTo' : 'restaurant.table.noFree')
              "
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="item in freeTables" :key="item.id" :value="item.id">
              {{ $t('restaurant.tableNo', { no: item.no }) }} ·
              {{ $t(`restaurant.area.${item.area}`) }} ·
              {{ $t('restaurant.seats', { count: item.seats }) }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
    <div class="space-y-3 border-t p-4">
      <div class="flex items-center justify-between gap-3 text-sm">
        <span class="text-muted-foreground">{{ $t('restaurant.table.split') }}</span>
        <span class="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon-sm"
            :disabled="people === 1"
            :aria-label="$t('restaurant.table.fewer')"
            @click="people -= 1"
          >
            <Minus />
          </Button>
          <span class="w-6 text-center font-semibold tabular-nums">{{ people }}</span>
          <Button
            variant="outline"
            size="icon-sm"
            :aria-label="$t('restaurant.table.morePeople')"
            @click="people += 1"
          >
            <Plus />
          </Button>
        </span>
      </div>
      <p v-if="people > 1" class="flex items-baseline justify-between text-sm">
        <span class="text-muted-foreground">{{ $t('restaurant.table.perPerson') }}</span>
        <span class="font-semibold tabular-nums">{{ formatCurrency(perPerson) }}</span>
      </p>
      <p class="flex items-baseline justify-between">
        <span class="text-muted-foreground text-sm">{{ $t('restaurant.order.total') }}</span>
        <span class="text-lg font-bold tabular-nums">{{ formatCurrency(table.total) }}</span>
      </p>
      <p v-if="table.state === 'waiting'" class="text-muted-foreground text-xs">
        {{ $t('restaurant.table.kitchenOpen') }}
      </p>
      <div class="grid grid-cols-2 gap-2">
        <Button
          v-for="payment in PAYMENTS"
          :key="payment"
          :variant="payment === 'card' ? 'default' : 'outline'"
          :disabled="table.state === 'waiting'"
          @click="emit('pay', payment)"
        >
          <component :is="paymentIcon[payment]" />
          {{ $t('restaurant.table.payWith', { method: $t(`restaurant.payment.${payment}`) }) }}
        </Button>
      </div>
    </div>
  </div>
</template>
