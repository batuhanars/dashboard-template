<script setup lang="ts">
import { PackageX } from 'lucide-vue-next'
import ShipmentHeader from './components/ShipmentHeader.vue'
import ShipmentParties from './components/ShipmentParties.vue'
import ShipmentProgress from './components/ShipmentProgress.vue'
import ShipmentTimeline from './components/ShipmentTimeline.vue'
import { useCargoStore } from './store'

const route = useRoute()
const { shipments } = storeToRefs(useCargoStore())
const shipment = computed(() => shipments.value.find(({ no }) => no === route.params.no))
</script>

<template>
  <div v-if="shipment" class="space-y-5">
    <ShipmentHeader :shipment="shipment" />
    <ShipmentProgress :shipment="shipment" />
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <ShipmentTimeline :shipment="shipment" />
      <ShipmentParties :shipment="shipment" />
    </div>
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="PackageX"
      :title="$t('cargo.shipment.notFound')"
      :description="$t('cargo.shipment.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'cargo-shipments' }">{{ $t('cargo.shipment.back') }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
