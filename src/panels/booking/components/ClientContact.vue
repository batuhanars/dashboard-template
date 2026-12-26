<script setup lang="ts">
import { Mail, Phone } from 'lucide-vue-next'
import type { Client } from '../appointments'

const props = defineProps<{ client: Client }>()
const { t } = useI18n()

const details = computed(() => {
  const { phone, email } = props.client
  return [
    { key: 'phone', icon: Phone, text: phone, href: `tel:${phone.replace(/[^\d+]/g, '')}` },
    { key: 'email', icon: Mail, text: email, href: `mailto:${email}` },
  ]
    .filter(({ text }) => text)
    .map((item) => ({ ...item, label: t(`booking.client.${item.key}`) }))
})
</script>

<template>
  <PanelCard :title="$t('booking.client.contact')">
    <DetailList :items="details" />
  </PanelCard>
</template>
