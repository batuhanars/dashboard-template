<script setup lang="ts">
import { Building2, CalendarDays, Mail, Phone } from 'lucide-vue-next'
import type { Ticket } from '@/lib/tickets'
import { formatDate } from '@/lib/format'
import MessagesAvatar from './MessagesAvatar.vue'

const props = defineProps<{ customer: Ticket['customer'] }>()

const rows = computed(() => [
  { key: 'company', icon: Building2, text: props.customer.company },
  { key: 'email', icon: Mail, text: props.customer.email, href: `mailto:${props.customer.email}` },
  {
    key: 'phone',
    icon: Phone,
    text: props.customer.phone,
    href: `tel:${props.customer.phone.replaceAll(' ', '')}`,
  },
  { key: 'since', icon: CalendarDays, text: formatDate(props.customer.since) },
])
</script>

<template>
  <PanelCard :title="$t('uiKit.tickets.customer')">
    <div class="flex items-center gap-3">
      <MessagesAvatar :name="customer.name" />
      <p class="min-w-0 truncate text-sm font-semibold">{{ customer.name }}</p>
    </div>
    <dl class="mt-4 space-y-3 text-sm">
      <div v-for="row in rows" :key="row.key" class="flex items-start gap-3">
        <component
          :is="row.icon"
          class="text-muted-foreground mt-0.5 size-4 shrink-0"
          aria-hidden="true"
        />
        <div class="min-w-0">
          <dt class="text-muted-foreground text-xs">{{ $t(`uiKit.tickets.field.${row.key}`) }}</dt>
          <dd class="break-words">
            <a v-if="row.href" :href="row.href" class="hover:text-primary hover:underline">
              {{ row.text }}
            </a>
            <template v-else>{{ row.text }}</template>
          </dd>
        </div>
      </div>
    </dl>
  </PanelCard>
</template>
