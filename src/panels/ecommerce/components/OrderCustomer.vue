<script setup lang="ts">
import { Mail, MapPin, Phone } from 'lucide-vue-next'
import { formatCurrency, formatDate, initials } from '@/lib/format'
import { turkeyProvinces } from '@/lib/turkey-provinces'
import { orderTotal, type Order } from '../orders'
import { useEcommerceStore } from '../store'

const OTHER_COUNT = 3
const props = defineProps<{ order: Order }>()

const { t } = useI18n()
const { orders } = storeToRefs(useEcommerceStore())

const details = computed(() => {
  const { email, phone, address, province } = props.order.customer
  const city = turkeyProvinces.find(({ plate }) => plate === province)?.name ?? ''
  return [
    { key: 'email', icon: Mail, text: email, href: `mailto:${email}` },
    { key: 'phone', icon: Phone, text: phone, href: `tel:${phone.replaceAll(' ', '')}` },
    { key: 'address', icon: MapPin, text: `${address}, ${city}` },
  ].map((item) => ({ ...item, label: t(`ecommerce.customer.${item.key}`) }))
})
const others = computed(() =>
  orders.value.filter(
    ({ no, customer }) => customer.id === props.order.customer.id && no !== props.order.no,
  ),
)
</script>

<template>
  <div class="space-y-5">
    <PanelCard :title="$t('ecommerce.order.customer')">
      <div class="flex items-center gap-3">
        <span
          class="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
          aria-hidden="true"
        >
          {{ initials(order.customer.name) }}
        </span>
        <p class="min-w-0 truncate text-sm font-semibold">{{ order.customer.name }}</p>
      </div>
      <DetailList class="mt-4" :items="details" />
    </PanelCard>

    <PanelCard
      v-if="others.length"
      :title="$t('ecommerce.order.others')"
      :subtitle="$t('ecommerce.order.othersCount', { count: others.length })"
      flush
    >
      <ul class="divide-border/60 divide-y border-t">
        <li v-for="other in others.slice(0, OTHER_COUNT)" :key="other.no">
          <RouterLink
            :to="{ name: 'ecommerce-order', params: { no: other.no } }"
            class="hover:bg-muted/50 focus-visible:ring-ring/50 flex items-center justify-between gap-3 px-5 py-3 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
          >
            <span>
              <span class="block font-medium tabular-nums">#{{ other.no }}</span>
              <span class="text-muted-foreground block text-xs">
                {{ formatDate(other.history.new) }}
              </span>
            </span>
            <span class="font-semibold tabular-nums">{{ formatCurrency(orderTotal(other)) }}</span>
          </RouterLink>
        </li>
      </ul>
    </PanelCard>
  </div>
</template>
