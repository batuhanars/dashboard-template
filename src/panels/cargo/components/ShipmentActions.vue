<script setup lang="ts">
import { ChevronDown, Truck, Undo2 } from 'lucide-vue-next'
import { FAIL_REASONS, nextStep, statusIcon, statusOf, type Shipment } from '../shipments'
import { useCargoStore } from '../store'
import { useShipmentActions } from './useShipmentActions'

/** Gönderinin bulunduğu yere göre yapılabilecek işlemler. */
const props = defineProps<{ shipment: Shipment }>()

const store = useCargoStore()
const { record } = useShipmentActions()

const status = computed(() => statusOf(props.shipment))
const next = computed(() => nextStep(props.shipment))
/** Varış şubesinin kuryeleri; üzerinde az gönderi olan önde. */
const couriers = computed(() =>
  store.couriers
    .filter(({ branchId }) => branchId === props.shipment.toId)
    .map((courier) => ({ ...courier, load: store.loads.get(courier.id) ?? 0 }))
    .sort((a, b) => a.load - b.load),
)
</script>

<template>
  <div v-if="next" class="flex flex-wrap gap-2">
    <Button
      v-if="status === 'undelivered'"
      variant="outline"
      @click="record(shipment, { status: 'returned' })"
    >
      <Undo2 />{{ $t('cargo.action.returned') }}
    </Button>
    <DropdownMenu v-if="status === 'outForDelivery'">
      <DropdownMenuTrigger as-child>
        <Button variant="outline">{{ $t('cargo.action.undelivered') }}<ChevronDown /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          v-for="reason in FAIL_REASONS"
          :key="reason"
          @select="record(shipment, { status: 'undelivered', reason })"
        >
          {{ $t(`cargo.reason.${reason}`) }}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <DropdownMenu v-if="next === 'outForDelivery'">
      <DropdownMenuTrigger as-child>
        <Button><Truck />{{ $t('cargo.action.outForDelivery') }}<ChevronDown /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" class="min-w-56">
        <DropdownMenuLabel>{{ $t('cargo.action.pickCourier') }}</DropdownMenuLabel>
        <DropdownMenuItem
          v-for="courier in couriers"
          :key="courier.id"
          class="justify-between gap-4"
          @select="record(shipment, { status: 'outForDelivery', courierId: courier.id })"
        >
          {{ courier.name }}
          <span class="text-muted-foreground text-xs tabular-nums">
            {{ $t('cargo.action.load', { count: courier.load }) }}
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <Button v-else @click="record(shipment, { status: next })">
      <component :is="statusIcon[next]" />
      {{ $t(`cargo.action.${next}`) }}
    </Button>
  </div>
</template>
