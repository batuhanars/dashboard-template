<script setup lang="ts">
import TicketsList from './components/TicketsList.vue'
import TicketsThread from './components/TicketsThread.vue'
import UiKitPage from './components/UiKitPage.vue'
import { useTicketsPage } from './components/useTicketsPage'

const page = useTicketsPage()
const { active, draft, drafts, filter, search, tabs, visible, subjectOf, bodyOf } = page
</script>

<template>
  <TicketsThread
    v-if="active"
    :key="active.id"
    v-model:draft="draft"
    :ticket="active"
    :subject="subjectOf(active)"
    :body-of="bodyOf"
    @reply="page.reply"
    @status="page.setStatus(active.id, $event)"
  />
  <UiKitPage v-else :title="$t('nav.uiKitInbox')" :description="$t('uiKit.tickets.description')">
    <TicketsList
      v-model:filter="filter"
      v-model:search="search"
      :tabs="tabs"
      :tickets="visible"
      :drafts="drafts"
      :subject-of="subjectOf"
      :body-of="bodyOf"
    />
  </UiKitPage>
</template>
