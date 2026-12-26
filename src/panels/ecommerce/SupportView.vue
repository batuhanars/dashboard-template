<script setup lang="ts">
import CustomerContact from './components/CustomerContact.vue'
import SupportOrder from './components/SupportOrder.vue'
import { useEcommerceStore } from './store'
import type { SupportTicket } from './support'

const { t } = useI18n()
const { tickets, orders } = storeToRefs(useEcommerceStore())

const orderLabel = ({ orderNo }: SupportTicket) =>
  orderNo ? t('ecommerce.order.title', { no: orderNo }) : ''
const inbox = useInbox(tickets, { draftsKey: 'ecommerce-ticket-drafts', detailOf: orderLabel })
const { active, draft, drafts, filter, search, tabs, visible, subjectOf, bodyOf } = inbox

const order = computed(() => orders.value.find(({ no }) => no === active.value?.orderNo))
</script>

<template>
  <InboxThread
    v-if="active"
    :key="active.id"
    v-model:draft="draft"
    :ticket="active"
    :subject="subjectOf(active)"
    :category="$t(`ecommerce.support.category.${active.category}`)"
    :body-of="bodyOf"
    @reply="inbox.reply"
    @status="inbox.setStatus(active.id, $event)"
  >
    <SupportOrder v-if="order" :order="order" />
    <CustomerContact :title="$t('ecommerce.order.customer')" :customer="active.customer" linked />
  </InboxThread>
  <div v-else class="space-y-5">
    <div>
      <h1 class="text-xl font-bold tracking-tight">{{ $t('ecommerce.nav.support') }}</h1>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('ecommerce.support.subtitle') }}</p>
    </div>
    <InboxList
      v-model:filter="filter"
      v-model:search="search"
      :tabs="tabs"
      :tickets="visible"
      :drafts="drafts"
      :subject-of="subjectOf"
      :detail-of="orderLabel"
      :body-of="bodyOf"
    />
  </div>
</template>
