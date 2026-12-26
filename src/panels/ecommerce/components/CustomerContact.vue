<script setup lang="ts">
import { Mail, MapPin, Phone } from 'lucide-vue-next'
import { initials } from '@/lib/format'
import { provinceName } from '@/lib/turkey-provinces'
import type { Customer } from '../orders'

const props = defineProps<{
  title: string
  customer: Customer
  /** Ad, müşteri sayfasına bağlanır. */
  linked?: boolean
}>()
const { t } = useI18n()

const details = computed(() => {
  const { email, phone, address, province } = props.customer
  return [
    { key: 'email', icon: Mail, text: email, href: `mailto:${email}` },
    { key: 'phone', icon: Phone, text: phone, href: `tel:${phone.replaceAll(' ', '')}` },
    { key: 'address', icon: MapPin, text: `${address}, ${provinceName(province)}` },
  ].map((item) => ({ ...item, label: t(`ecommerce.customer.${item.key}`) }))
})
</script>

<template>
  <PanelCard :title="title">
    <div class="flex items-center gap-3">
      <span
        class="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
        aria-hidden="true"
      >
        {{ initials(customer.name) }}
      </span>
      <RouterLink
        v-if="linked"
        :to="{ name: 'ecommerce-customer', params: { id: customer.id } }"
        class="hover:text-primary min-w-0 truncate text-sm font-semibold hover:underline"
      >
        {{ customer.name }}
      </RouterLink>
      <p v-else class="min-w-0 truncate text-sm font-semibold">{{ customer.name }}</p>
    </div>
    <DetailList class="mt-4" :items="details" />
  </PanelCard>
</template>
