<script setup lang="ts">
import { Minus, Plus } from 'lucide-vue-next'
import { formatCurrency } from '@/lib/format'
import type { OrderDraft } from '../orders'
import { useRestaurantStore } from '../store'
import ChannelPicker from './ChannelPicker.vue'
import MenuPicker from './MenuPicker.vue'
import { useOrderForm } from './useOrderForm'

const props = defineProps<{ initial: OrderDraft; isNew: boolean; cancellable: boolean }>()
const emit = defineEmits<{ save: [draft: OrderDraft]; cancelOrder: [] }>()

const store = useRestaurantStore()
const form = useOrderForm(props.initial, (draft) => emit('save', draft))
const { channel, tableId, customer, lines, isDineIn, errors, total } = form
</script>

<template>
  <form class="flex min-h-0 flex-1 flex-col" novalidate @submit.prevent="form.submit">
    <div class="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 pb-4">
      <ChannelPicker v-model="channel" :label="$t('restaurant.order.channel')" />
      <div v-if="isDineIn" class="space-y-1.5">
        <Label for="order-table">{{ $t('restaurant.order.table') }}</Label>
        <Select v-model="tableId">
          <SelectTrigger id="order-table" class="w-full" :aria-invalid="!!errors.table">
            <SelectValue :placeholder="$t('restaurant.order.tablePlaceholder')" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="table in store.tables" :key="table.id" :value="table.id">
              {{ $t('restaurant.tableNo', { no: table.no }) }} ·
              {{ $t(`restaurant.area.${table.area}`) }} ·
              {{ $t('restaurant.seats', { count: table.seats }) }}
            </SelectItem>
          </SelectContent>
        </Select>
        <p v-if="errors.table" class="text-destructive text-xs">{{ errors.table }}</p>
      </div>
      <div v-else class="space-y-1.5">
        <Label for="order-customer">{{ $t('restaurant.order.customer') }}</Label>
        <Input id="order-customer" v-model="customer" :aria-invalid="!!errors.customer" />
        <p v-if="errors.customer" class="text-destructive text-xs">{{ errors.customer }}</p>
      </div>
      <MenuPicker :quantity-of="form.quantityOf" @add="form.addItem" />
      <section>
        <h3 class="text-sm font-semibold">{{ $t('restaurant.order.ticket') }}</h3>
        <ul v-if="lines.length" class="divide-border/60 mt-1 divide-y">
          <li v-for="line in lines" :key="line.itemId" class="py-2.5">
            <div class="flex items-center gap-2 text-sm">
              <span class="min-w-0 flex-1 font-medium">{{ line.name }}</span>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                :aria-label="$t('restaurant.order.less', { name: line.name })"
                @click="form.changeQuantity(line.itemId, -1)"
              >
                <Minus />
              </Button>
              <span class="w-6 text-center font-semibold tabular-nums">{{ line.quantity }}</span>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                :aria-label="$t('restaurant.order.more', { name: line.name })"
                @click="form.changeQuantity(line.itemId, 1)"
              >
                <Plus />
              </Button>
              <span class="w-20 text-right tabular-nums">
                {{ formatCurrency(line.price * line.quantity) }}
              </span>
            </div>
            <Input
              v-model="line.note"
              class="mt-2 h-8 text-xs md:text-xs"
              maxlength="80"
              :placeholder="$t('restaurant.order.note')"
              :aria-label="$t('restaurant.order.noteFor', { name: line.name })"
            />
          </li>
        </ul>
        <p
          v-else
          class="mt-1 text-sm"
          :class="errors.lines ? 'text-destructive' : 'text-muted-foreground'"
        >
          {{ errors.lines || $t('restaurant.order.ticketEmpty') }}
        </p>
      </section>
    </div>
    <div class="border-t p-4">
      <p class="mb-3 flex items-baseline justify-between">
        <span class="text-muted-foreground text-sm">{{ $t('restaurant.order.total') }}</span>
        <span class="text-lg font-bold tabular-nums">{{ formatCurrency(total) }}</span>
      </p>
      <div class="flex gap-2">
        <Button
          v-if="cancellable"
          type="button"
          variant="ghost"
          class="text-destructive hover:text-destructive"
          @click="emit('cancelOrder')"
        >
          {{ $t('restaurant.order.cancel') }}
        </Button>
        <Button type="submit" class="ml-auto">
          {{ $t(isNew ? 'restaurant.order.send' : 'common.save') }}
        </Button>
      </div>
    </div>
  </form>
</template>
