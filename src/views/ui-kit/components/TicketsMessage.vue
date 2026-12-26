<script setup lang="ts">
import type { TicketMessage } from '@/lib/tickets'
import { formatDateTime, formatMessageTime } from '@/lib/format'
import MessagesAvatar from './MessagesAvatar.vue'

const props = defineProps<{
  message: TicketMessage
  body: string
  sender: string
  recipient: string
  folded: boolean
}>()
const emit = defineEmits<{ toggle: [] }>()

const isTeam = computed(() => props.message.author === 'team')
</script>

<template>
  <li :class="isTeam && 'bg-primary/[0.04]'">
    <button
      type="button"
      :aria-expanded="!folded"
      class="hover:bg-accent/40 focus-visible:ring-ring/50 flex w-full gap-3 px-4 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset sm:px-5"
      :class="folded ? 'items-center py-2.5' : 'items-start pt-4 pb-3'"
      @click="emit('toggle')"
    >
      <MessagesAvatar :name="sender" :class="folded && 'scale-75'" />
      <span
        class="min-w-0 flex-1"
        :class="folded && 'flex flex-col sm:flex-row sm:items-baseline sm:gap-3'"
      >
        <span class="truncate text-sm font-semibold sm:shrink-0">{{ sender }}</span>
        <span v-if="folded" class="text-muted-foreground truncate text-sm">{{ body }}</span>
        <span v-else class="text-muted-foreground block truncate text-xs">
          {{ $t('uiKit.tickets.to', { name: recipient }) }}
        </span>
      </span>
      <time
        :datetime="message.sentAt"
        class="text-muted-foreground shrink-0 text-xs tabular-nums"
        :class="!folded && 'mt-0.5'"
      >
        {{ folded ? formatMessageTime(message.sentAt) : formatDateTime(message.sentAt) }}
      </time>
    </button>
    <p
      v-if="!folded"
      class="max-w-prose px-4 pb-5 text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap sm:pr-5 sm:pl-18"
      v-text="body"
    />
  </li>
</template>
