<script setup lang="ts">
import { PackageX } from 'lucide-vue-next'
import OrderCustomer from './components/OrderCustomer.vue'
import OrderHeader from './components/OrderHeader.vue'
import OrderItems from './components/OrderItems.vue'
import OrderProgress from './components/OrderProgress.vue'
import { useEcommerceStore } from './store'

const route = useRoute()
const { orders } = storeToRefs(useEcommerceStore())

const order = computed(() => orders.value.find(({ no }) => String(no) === route.params.no))
</script>

<template>
  <div v-if="order" class="space-y-5">
    <OrderHeader :order="order" />
    <OrderProgress :order="order" />
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <OrderItems :order="order" />
      <OrderCustomer :order="order" />
    </div>
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="PackageX"
      :title="$t('ecommerce.order.notFound')"
      :description="$t('ecommerce.order.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'ecommerce-orders' }">{{ $t('ecommerce.order.back') }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
