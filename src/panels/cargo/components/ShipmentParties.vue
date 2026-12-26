<script setup lang="ts">
import { Building2, MapPin, Package, Phone, Truck, User, Wallet, Zap } from 'lucide-vue-next'
import { decimalText } from '@/lib/decimal'
import { formatCurrency } from '@/lib/format'
import { courierIdOf, type Shipment } from '../shipments'
import { useCargoStore } from '../store'

const props = defineProps<{ shipment: Shipment }>()
const { t } = useI18n()
const store = useCargoStore()

const phoneItem = (phone: string) => ({
  key: 'phone',
  icon: Phone,
  label: t('cargo.shipment.phone'),
  text: phone,
  href: `tel:${phone.replace(/\s/g, '')}`,
})
const branchItem = (id: string) => ({
  key: 'branch',
  icon: Building2,
  label: t('cargo.shipment.branch'),
  text: store.branchName(id),
})

const cards = computed(() => {
  const { recipient, sender, fromId, toId, service, weight, price, payer } = props.shipment
  const courier = store.courierName(courierIdOf(props.shipment))
  return [
    {
      key: 'recipient',
      items: [
        { key: 'name', icon: User, label: t('cargo.shipment.name'), text: recipient.name },
        phoneItem(recipient.phone),
        {
          key: 'address',
          icon: MapPin,
          label: t('cargo.shipment.address'),
          text: recipient.address,
        },
        branchItem(toId),
      ],
    },
    {
      key: 'sender',
      items: [
        { key: 'name', icon: User, label: t('cargo.shipment.name'), text: sender.name },
        phoneItem(sender.phone),
        branchItem(fromId),
      ],
    },
    {
      key: 'parcel',
      items: [
        {
          key: 'service',
          icon: Zap,
          label: t('cargo.shipment.service'),
          text: t(`cargo.service.${service}`),
        },
        {
          key: 'weight',
          icon: Package,
          label: t('cargo.shipment.weight'),
          text: t('cargo.kg', { value: decimalText(weight) }),
        },
        {
          key: 'price',
          icon: Wallet,
          label: t('cargo.shipment.price'),
          text: `${formatCurrency(price)} · ${t(`cargo.payer.${payer}`)}`,
        },
        ...(courier
          ? [{ key: 'courier', icon: Truck, label: t('cargo.shipment.courier'), text: courier }]
          : []),
      ],
    },
  ]
})
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
    <PanelCard v-for="card in cards" :key="card.key" :title="$t(`cargo.shipment.${card.key}`)">
      <DetailList :items="card.items" />
    </PanelCard>
  </div>
</template>
