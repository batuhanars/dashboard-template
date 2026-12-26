<script setup lang="ts">
import { Building2, CalendarDays, Mail, Phone } from 'lucide-vue-next'
import type { Ticket } from '@/lib/tickets'
import { formatDate } from '@/lib/format'
import MessagesAvatar from './MessagesAvatar.vue'

const props = defineProps<{ customer: Ticket['customer'] }>()
const { t } = useI18n()

const rows = computed(() =>
  [
    { key: 'company', icon: Building2, text: props.customer.company },
    {
      key: 'email',
      icon: Mail,
      text: props.customer.email,
      href: `mailto:${props.customer.email}`,
    },
    {
      key: 'phone',
      icon: Phone,
      text: props.customer.phone,
      href: `tel:${props.customer.phone.replaceAll(' ', '')}`,
    },
    { key: 'since', icon: CalendarDays, text: formatDate(props.customer.since) },
  ].map((row) => ({ ...row, label: t(`uiKit.tickets.field.${row.key}`) })),
)
</script>

<template>
  <PanelCard :title="$t('uiKit.tickets.customer')">
    <div class="flex items-center gap-3">
      <MessagesAvatar :name="customer.name" />
      <p class="min-w-0 truncate text-sm font-semibold">{{ customer.name }}</p>
    </div>
    <DetailList class="mt-4" :items="rows" />
  </PanelCard>
</template>
