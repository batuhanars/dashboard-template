<script setup lang="ts">
import { Search } from 'lucide-vue-next'
import { formatMessageTime } from '@/lib/format'
import type { ChatMessage, Conversation } from '@/lib/messages'
import MessagesAvatar from './MessagesAvatar.vue'
import type { ConversationFilter } from './useMessagesPage'

const props = defineProps<{
  conversations: Conversation[]
  activeId: string | null
  unreadCount: number
  typing: ReadonlySet<string>
  drafts: Record<string, string>
  textOf: (message: ChatMessage) => string
}>()
const emit = defineEmits<{ open: [id: string] }>()
const search = defineModel<string>('search', { required: true })
const filter = defineModel<ConversationFilter>('filter', { required: true })

const rows = computed(() =>
  props.conversations.map((conversation) => {
    const last = conversation.messages.at(-1)
    const draft = conversation.id === props.activeId ? '' : props.drafts[conversation.id]?.trim()
    return {
      ...conversation,
      draft,
      preview: draft || (last ? props.textOf(last) : ''),
      time: last ? formatMessageTime(last.sentAt) : '',
      fromMe: !draft && last?.author === 'me',
    }
  }),
)
</script>

<template>
  <div class="flex min-h-0 flex-col">
    <div class="space-y-3 border-b p-4">
      <div class="relative">
        <Search
          class="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input
          v-model="search"
          type="search"
          class="pl-9"
          :placeholder="$t('uiKit.messages.search')"
          :aria-label="$t('uiKit.messages.search')"
        />
      </div>
      <Tabs v-model="filter">
        <TabsList class="w-full">
          <TabsTrigger value="all">{{ $t('common.all') }}</TabsTrigger>
          <TabsTrigger value="unread">
            {{ $t('uiKit.messages.unread') }}
            <span v-if="unreadCount" class="text-primary text-xs font-semibold tabular-nums">
              {{ unreadCount }}
            </span>
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>

    <ul v-if="rows.length" class="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-2">
      <li v-for="row in rows" :key="row.id">
        <button
          type="button"
          class="hover:bg-accent/60 focus-visible:ring-ring/50 aria-[current=true]:bg-primary/10 flex w-full items-center gap-3 rounded-lg p-2.5 text-left transition-colors outline-none focus-visible:ring-3"
          :aria-current="row.id === activeId"
          @click="emit('open', row.id)"
        >
          <MessagesAvatar :name="row.name" :online="row.online" />
          <span class="min-w-0 flex-1">
            <span class="flex items-baseline justify-between gap-2">
              <span class="truncate text-sm" :class="row.unread ? 'font-bold' : 'font-medium'">
                {{ row.name }}
              </span>
              <span class="text-muted-foreground shrink-0 text-xs tabular-nums">
                {{ row.time }}
              </span>
            </span>
            <span class="mt-0.5 flex items-center justify-between gap-2">
              <span v-if="typing.has(row.id)" class="text-primary truncate text-xs">
                {{ $t('uiKit.messages.typing') }}
              </span>
              <span v-else class="text-muted-foreground truncate text-xs">
                <span v-if="row.draft" class="text-destructive">
                  {{ $t('uiKit.messages.draft') }}
                </span>
                <template v-if="row.fromMe">{{ $t('uiKit.messages.you') }} </template>
                {{ row.preview }}
              </span>
              <span
                v-if="row.unread"
                class="bg-primary text-primary-foreground flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums"
              >
                {{ row.unread }}
                <span class="sr-only">{{ $t('uiKit.messages.unread') }}</span>
              </span>
            </span>
          </span>
        </button>
      </li>
    </ul>
    <EmptyState v-else class="flex-1 justify-center" :title="$t('common.noRecords')" />
  </div>
</template>
