<script setup lang="ts">
import { formatMessageTime } from '@/lib/format'
import { useEcommerceStore } from '../store'

/** Siparişin ya da müşterinin destek talepleri; talep yoksa hiç görünmez. */
const props = defineProps<{ orderNo?: number; customerId?: string }>()

const { tickets } = storeToRefs(useEcommerceStore())
const { subjectOf } = useTicketTexts()

const related = computed(() =>
  tickets.value.filter(({ orderNo, customer }) =>
    props.orderNo ? orderNo === props.orderNo : customer.id === props.customerId,
  ),
)
</script>

<template>
  <PanelCard v-if="related.length" :title="$t('ecommerce.support.related')" flush>
    <ul class="divide-border/60 divide-y border-t">
      <li v-for="ticket in related" :key="ticket.id">
        <RouterLink
          :to="{ name: 'ecommerce-support', query: { ticket: ticket.id } }"
          class="hover:bg-muted/50 focus-visible:ring-ring/50 block px-5 py-3 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
        >
          <span class="block text-sm font-medium">{{ subjectOf(ticket) }}</span>
          <span class="mt-1.5 flex items-center justify-between gap-3">
            <InboxStatus :status="ticket.status" />
            <span class="text-muted-foreground text-xs tabular-nums">
              {{ formatMessageTime(ticket.messages.at(-1)?.sentAt) }}
            </span>
          </span>
        </RouterLink>
      </li>
    </ul>
  </PanelCard>
</template>
