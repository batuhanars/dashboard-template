<script setup lang="ts">
import { Search } from 'lucide-vue-next'
import type { Ticket, TicketFilter, TicketMessage } from '@/lib/tickets'
import { formatMessageTime } from '@/lib/format'
import MessagesAvatar from './MessagesAvatar.vue'
import TicketsStatus from './TicketsStatus.vue'

defineProps<{
  tickets: Ticket[]
  tabs: { value: TicketFilter; label: string; count: number }[]
  drafts: Record<string, string>
  subjectOf: (ticket: Ticket) => string
  bodyOf: (message: TicketMessage) => string
}>()
const filter = defineModel<TicketFilter>('filter', { required: true })
const search = defineModel<string>('search', { required: true })
</script>

<template>
  <FolderTabs v-model="filter" :items="tabs">
    <PanelCard flush content-class="overflow-hidden rounded-b-xl">
      <div class="border-b p-3 sm:px-4">
        <div class="relative sm:max-w-xs">
          <Search
            class="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            v-model="search"
            type="search"
            class="pl-9"
            :placeholder="$t('uiKit.tickets.search')"
            :aria-label="$t('uiKit.tickets.search')"
          />
        </div>
      </div>

      <ul v-if="tickets.length" class="divide-y">
        <li v-for="ticket in tickets" :key="ticket.id">
          <RouterLink
            :to="{ query: { ticket: ticket.id } }"
            class="hover:bg-accent/50 focus-visible:ring-ring/50 flex items-start gap-3 px-3 py-3.5 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset sm:px-4"
          >
            <MessagesAvatar :name="ticket.customer.name" />
            <span class="min-w-0 flex-1">
              <span class="flex items-baseline justify-between gap-3">
                <span class="text-muted-foreground truncate text-xs">
                  <span class="text-foreground text-sm" :class="ticket.unread && 'font-semibold'">
                    {{ ticket.customer.name }}
                  </span>
                  · {{ ticket.customer.company }}
                </span>
                <span class="text-muted-foreground flex shrink-0 items-center gap-2 text-xs">
                  <time :datetime="ticket.messages.at(-1)?.sentAt" class="tabular-nums">
                    {{ formatMessageTime(ticket.messages.at(-1)?.sentAt) }}
                  </time>
                  <span v-if="ticket.unread" class="bg-primary size-2 rounded-full">
                    <span class="sr-only">{{ $t('uiKit.tickets.unread') }}</span>
                  </span>
                </span>
              </span>
              <span class="mt-0.5 block truncate text-sm" :class="ticket.unread && 'font-semibold'">
                {{ subjectOf(ticket) }}
                <span
                  v-if="ticket.messages.length > 1"
                  class="text-muted-foreground ml-1 text-xs font-normal tabular-nums"
                >
                  {{ $t('uiKit.tickets.count', { count: ticket.messages.length }) }}
                </span>
              </span>
              <span class="mt-1 flex items-center justify-between gap-3">
                <span class="text-muted-foreground min-w-0 truncate text-xs">
                  <template v-if="drafts[ticket.id]?.trim()">
                    <span class="text-destructive">{{ $t('uiKit.messages.draft') }}</span>
                    {{ drafts[ticket.id] }}
                  </template>
                  <template v-else-if="ticket.messages.length">
                    {{ bodyOf(ticket.messages.at(-1)!) }}
                  </template>
                </span>
                <TicketsStatus :status="ticket.status" class="shrink-0" />
              </span>
            </span>
          </RouterLink>
        </li>
      </ul>
      <EmptyState v-else :title="$t('common.noRecords')" />
    </PanelCard>
  </FolderTabs>
</template>
