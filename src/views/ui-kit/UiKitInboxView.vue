<script setup lang="ts">
import { createTickets, type SampleTicket } from '@/lib/mocks/data/tickets'
import InboxCustomer from './components/InboxCustomer.vue'
import UiKitPage from './components/UiKitPage.vue'

const companyOf = ({ customer }: SampleTicket) => customer.company
const tickets = shallowRef(createTickets())
const inbox = useInbox(tickets, { draftsKey: 'ui-kit-ticket-drafts', detailOf: companyOf })
const { active, draft, drafts, filter, search, tabs, visible, subjectOf, bodyOf } = inbox
</script>

<template>
  <InboxThread
    v-if="active"
    :key="active.id"
    v-model:draft="draft"
    :ticket="active"
    :subject="subjectOf(active)"
    :category="$t(`uiKit.tickets.category.${active.category}`)"
    :body-of="bodyOf"
    @reply="inbox.reply"
    @status="inbox.setStatus(active.id, $event)"
  >
    <InboxCustomer :customer="active.customer" />
  </InboxThread>
  <UiKitPage v-else :title="$t('nav.uiKitInbox')" :description="$t('uiKit.tickets.description')">
    <InboxList
      v-model:filter="filter"
      v-model:search="search"
      :tabs="tabs"
      :tickets="visible"
      :drafts="drafts"
      :subject-of="subjectOf"
      :detail-of="companyOf"
      :body-of="bodyOf"
    />
  </UiKitPage>
</template>
