<script setup lang="ts">
import { CircleX } from 'lucide-vue-next'
import { formatCurrency } from '@/lib/format'
import {
  BOARD_STATUSES,
  channelIcon,
  nextStatus,
  orderTotal,
  statusDotClass,
  type BoardStatus,
  type Order,
} from '../orders'
import OrderTimer from './OrderTimer.vue'
import { useOrderLabel } from './useOrderLabel'

const props = defineProps<{
  order: Order
  column: BoardStatus
  isFirst: boolean
  isLast: boolean
}>()
const emit = defineEmits<{
  edit: []
  cancel: []
  shift: [direction: 'up' | 'down']
  send: [status: BoardStatus]
}>()

const { t } = useI18n()
const labelOf = useOrderLabel()
const next = computed(() => nextStatus[props.column])
const targets = computed(() =>
  BOARD_STATUSES.filter((status) => status !== props.column).map((status) => ({
    id: status,
    label: t(`restaurant.status.${status}`),
    dotClass: statusDotClass[status],
  })),
)
</script>

<template>
  <article class="bg-card rounded-lg border p-3 shadow-xs">
    <div class="flex items-start gap-2">
      <button
        type="button"
        class="group focus-visible:ring-ring/50 min-w-0 flex-1 rounded-sm text-left outline-none focus-visible:ring-3"
        @click="emit('edit')"
      >
        <span class="block text-sm font-semibold wrap-anywhere group-hover:underline">
          {{ labelOf(order) }}
        </span>
        <span class="text-muted-foreground flex items-center gap-1.5 text-xs tabular-nums">
          <component :is="channelIcon[order.channel]" class="size-3.5" aria-hidden="true" />
          {{ $t(`restaurant.channel.${order.channel}`) }} · #{{ order.no }}
        </span>
      </button>
      <OrderTimer v-if="next" :order="order" />
      <KanbanCardMenu
        :title="labelOf(order)"
        :targets="targets"
        :is-first="isFirst"
        :is-last="isLast"
        @shift="emit('shift', $event)"
        @send="emit('send', $event)"
      >
        <DropdownMenuItem v-if="next" @select="emit('cancel')">
          <CircleX class="text-destructive" />{{ $t('restaurant.order.cancel') }}
        </DropdownMenuItem>
      </KanbanCardMenu>
    </div>

    <ul class="mt-2.5 space-y-1 border-t pt-2.5 text-sm">
      <li v-for="line in order.lines" :key="line.itemId" class="flex gap-2">
        <span class="w-6 shrink-0 font-semibold tabular-nums">{{ line.quantity }}×</span>
        <span class="min-w-0">
          {{ line.name }}
          <span v-if="line.note" class="text-warning block text-xs font-medium">
            {{ line.note }}
          </span>
        </span>
      </li>
    </ul>

    <Button
      v-if="next"
      size="sm"
      class="mt-3 w-full"
      :variant="column === 'ready' ? 'default' : 'outline'"
      @click="emit('send', next)"
    >
      {{ $t(`restaurant.advance.${column}`) }}
    </Button>
    <p v-else class="text-muted-foreground mt-2.5 border-t pt-2 text-xs tabular-nums">
      {{ formatCurrency(orderTotal(order)) }}
    </p>
  </article>
</template>
