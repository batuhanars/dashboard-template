<script setup lang="ts">
import { Phone, SearchX, User } from 'lucide-vue-next'
import ListingClients from './components/ListingClients.vue'
import ListingHeader from './components/ListingHeader.vue'
import ListingHistory from './components/ListingHistory.vue'
import ListingSummary from './components/ListingSummary.vue'
import ViewingSheet from './components/ViewingSheet.vue'
import { useViewingEditor } from './components/useViewingEditor'
import { useRealEstateStore } from './store'

const { t } = useI18n()
const route = useRoute()
const store = useRealEstateStore()
const editor = useViewingEditor()

const listing = computed(() => store.listings.find(({ no }) => String(no) === route.params.no))
const contacts = computed(() => {
  if (!listing.value) return []
  const { owner, agentId } = listing.value
  const agent = store.agents.find(({ id }) => id === agentId)
  return [
    { key: 'owner', name: owner.name, phone: owner.phone },
    { key: 'agent', name: agent?.name ?? '', phone: agent?.phone ?? '' },
  ].map(({ key, name, phone }) => ({
    key,
    items: [
      { key: 'name', icon: User, label: t('realestate.name'), text: name },
      {
        key: 'phone',
        icon: Phone,
        label: t('realestate.phone'),
        text: phone,
        href: `tel:${phone.replace(/\s/g, '')}`,
      },
    ],
  }))
})
const plan = (requestId?: string) =>
  editor.create({ listingId: listing.value?.id, agentId: listing.value?.agentId, requestId })
</script>

<template>
  <div v-if="listing" class="space-y-5">
    <ListingHeader :listing="listing" @plan="plan()" />
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div class="min-w-0 space-y-5">
        <ListingSummary :listing="listing" />
        <ListingHistory :listing="listing" />
      </div>
      <div class="space-y-5">
        <ListingClients v-if="listing.status === 'active'" :listing="listing" @plan="plan" />
        <PanelCard
          v-for="contact in contacts"
          :key="contact.key"
          :title="$t(`realestate.listing.${contact.key}`)"
        >
          <DetailList :items="contact.items" />
        </PanelCard>
      </div>
    </div>
    <ViewingSheet :editor="editor" />
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="SearchX"
      :title="$t('realestate.listing.notFound')"
      :description="$t('realestate.listing.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'realestate-listings' }">
          {{ $t('realestate.nav.listings') }}
        </RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
