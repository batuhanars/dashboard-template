<script setup lang="ts">
import { MessagesSquare } from 'lucide-vue-next'
import MessagesComposer from './components/MessagesComposer.vue'
import MessagesList from './components/MessagesList.vue'
import MessagesThread from './components/MessagesThread.vue'
import UiKitPage from './components/UiKitPage.vue'
import { useMessagesPage } from './components/useMessagesPage'

const page = useMessagesPage()
const { active, activeId, draft, drafts, filter, search, textOf, typing, unreadCount, visible } =
  page

// Dar ekranda önce liste görünür; geniş ekranda ilk yazışma açık gelir
const isWide = useMediaQuery('(min-width: 1024px)')
if (isWide.value) page.open(visible.value[0]?.id ?? null)
</script>

<template>
  <UiKitPage :title="$t('nav.uiKitMessages')" :description="$t('uiKit.messages.description')">
    <PanelCard
      flush
      content-class="grid h-[calc(100dvh-12.25rem-var(--shell-inset))] flex-none min-h-[30rem] grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] overflow-hidden rounded-xl lg:grid-cols-[20rem_minmax(0,1fr)]"
    >
      <MessagesList
        v-model:search="search"
        v-model:filter="filter"
        class="lg:border-r"
        :class="active && 'max-lg:hidden'"
        :conversations="visible"
        :active-id="activeId"
        :unread-count="unreadCount"
        :typing="typing"
        :drafts="drafts"
        :text-of="textOf"
        @open="page.open"
      />
      <div v-if="active" class="flex min-h-0 min-w-0 flex-col">
        <MessagesThread
          :key="active.id"
          :conversation="active"
          :typing="typing.has(active.id)"
          :text-of="textOf"
          @back="page.open(null)"
        />
        <MessagesComposer v-model="draft" @send="page.send" />
      </div>
      <EmptyState
        v-else
        class="justify-center max-lg:hidden"
        :icon="MessagesSquare"
        :title="$t('uiKit.messages.pick')"
      />
    </PanelCard>
  </UiKitPage>
</template>
