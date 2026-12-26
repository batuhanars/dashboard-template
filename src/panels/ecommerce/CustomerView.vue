<script setup lang="ts">
import { UserX } from 'lucide-vue-next'
import { formatDate, formatNumber } from '@/lib/format'
import { sumBy } from '@/lib/period'
import CustomerContact from './components/CustomerContact.vue'
import CustomerKpis from './components/CustomerKpis.vue'
import CustomerOrders from './components/CustomerOrders.vue'
import CustomerSpending from './components/CustomerSpending.vue'
import RelatedTickets from './components/RelatedTickets.vue'
import { useProductNames } from './components/useProductNames'
import { segmentTone } from './customers'
import { useEcommerceStore } from './store'

const TOP_COUNT = 4

const route = useRoute()
const { customers } = storeToRefs(useEcommerceStore())
const { nameById } = useProductNames()

const customer = computed(() => customers.value.find(({ id }) => id === route.params.id))
const favorites = computed(() =>
  sumBy(
    (customer.value?.orders ?? []).flatMap(({ items }) =>
      items.map(({ productId, quantity }) => [productId, quantity] as const),
    ),
  )
    .slice(0, TOP_COUNT)
    .map((item) => ({ ...item, name: nameById(item.id) })),
)
</script>

<template>
  <div v-if="customer" class="space-y-5">
    <header>
      <BackLink to="ecommerce-customers">{{ $t('ecommerce.customer.back') }}</BackLink>
      <div class="mt-3 flex flex-wrap items-center gap-2.5">
        <h1 class="text-xl font-bold tracking-tight">{{ customer.name }}</h1>
        <StatusBadge :tone="segmentTone[customer.segment]">
          {{ $t(`ecommerce.segment.${customer.segment}`) }}
        </StatusBadge>
      </div>
      <p class="text-muted-foreground mt-0.5 text-sm">
        {{ $t('ecommerce.customer.since', { date: formatDate(customer.firstOrderAt) }) }}
      </p>
    </header>
    <CustomerKpis :key="customer.id" :customer="customer" />
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div class="min-w-0 space-y-5">
        <CustomerSpending :key="customer.id" :customer="customer" />
        <CustomerOrders :customer="customer" />
      </div>
      <div class="space-y-5">
        <CustomerContact :title="$t('ecommerce.customer.contact')" :customer="customer" />
        <RelatedTickets :customer-id="customer.id" />
        <RankedList
          :title="$t('ecommerce.customer.favorites')"
          :items="favorites"
          :format="(value) => $t('ecommerce.pieces', { count: formatNumber(value) })"
        />
      </div>
    </div>
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="UserX"
      :title="$t('ecommerce.customer.notFound')"
      :description="$t('ecommerce.customer.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'ecommerce-customers' }">
          {{ $t('ecommerce.customer.back') }}
        </RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
