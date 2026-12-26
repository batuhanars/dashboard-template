<script setup lang="ts">
import { CalendarPlus, UserSearch } from 'lucide-vue-next'
import { formatShare } from '@/lib/format'
import type { Listing } from '../listings'
import { matchesOf } from '../requests'
import { useRealEstateStore } from '../store'
import { useListingText } from './useListingText'

/** İlana uyan açık talepler */
const props = defineProps<{ listing: Listing }>()
defineEmits<{ plan: [requestId: string] }>()

const store = useRealEstateStore()
const { priceText } = useListingText()
const clients = computed(() =>
  store.requests
    .filter(({ isOpen }) => isOpen)
    .flatMap((request) =>
      matchesOf(request, [props.listing]).map(({ score }) => ({ request, score })),
    )
    .sort((a, b) => b.score - a.score),
)
</script>

<template>
  <PanelCard
    :title="$t('realestate.listing.clients')"
    :subtitle="$t('realestate.listing.clientsDesc', clients.length)"
    flush
  >
    <ul v-if="clients.length" class="divide-border/60 divide-y border-t">
      <li
        v-for="{ request, score } in clients"
        :key="request.id"
        class="flex items-center gap-3 px-5 py-2.5 text-sm"
      >
        <div class="min-w-0 flex-1">
          <RouterLink
            :to="{ name: 'realestate-requests', query: { id: request.id } }"
            class="font-medium hover:underline"
          >
            {{ request.name }}
          </RouterLink>
          <p class="text-muted-foreground truncate text-xs tabular-nums">
            {{
              $t('realestate.request.upTo', { price: priceText(request.maxPrice, request.purpose) })
            }}
          </p>
        </div>
        <span class="text-xs font-semibold tabular-nums">{{ formatShare(score) }}</span>
        <Button
          variant="ghost"
          size="icon-sm"
          :aria-label="$t('realestate.viewing.planFor', { name: request.name })"
          @click="$emit('plan', request.id)"
        >
          <CalendarPlus />
        </Button>
      </li>
    </ul>
    <EmptyState v-else :icon="UserSearch" :title="$t('realestate.listing.noClients')" />
  </PanelCard>
</template>
