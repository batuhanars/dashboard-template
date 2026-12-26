<script setup lang="ts">
import { ArrowLeft, Pencil, Phone, SearchX } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import { isHome, roomsText } from '../listings'
import { useRealEstateStore } from '../store'
import MatchCard from './MatchCard.vue'
import { useListingText } from './useListingText'
import type { RequestSummary } from './useRequestsPage'
import { useUndoable } from './useUndoable'

const props = defineProps<{ request: RequestSummary }>()
defineEmits<{ back: []; edit: []; plan: [listingId: string, agentId: string] }>()

const { t } = useI18n()
const store = useRealEstateStore()
const run = useUndoable()
const { priceText } = useListingText()

const criteria = computed(() => {
  const { kind, purpose, maxPrice, minArea, minRooms, districts } = props.request
  return [
    t(`realestate.purpose.${purpose}`),
    t(`realestate.kind.${kind}`),
    t('realestate.request.upTo', { price: priceText(maxPrice, purpose) }),
    ...(minArea ? [t('realestate.request.minArea', { count: formatNumber(minArea) })] : []),
    ...(isHome(kind) && minRooms
      ? [t('realestate.request.minRooms', { rooms: roomsText(minRooms) })]
      : []),
    districts.length ? districts.join(', ') : t('realestate.listing.allDistricts'),
  ]
})
/** Bu müşteriye ilanın son gösterimi; iptal edilen sayılmaz */
const viewingOf = (listingId: string) =>
  store.viewings
    .filter(
      (viewing) =>
        viewing.listingId === listingId &&
        viewing.requestId === props.request.id &&
        viewing.outcome !== 'cancelled',
    )
    .at(-1)

function toggleOpen() {
  const { id, name, isOpen } = props.request
  run(t(`realestate.toast.${isOpen ? 'requestClosed' : 'requestReopened'}`, { name }), () =>
    store.updateRequest(id, { isOpen: !isOpen }),
  )
}
</script>

<template>
  <div>
    <div class="border-b p-5">
      <Button variant="ghost" size="sm" class="mb-3 -ml-2 lg:hidden" @click="$emit('back')">
        <ArrowLeft />{{ $t('realestate.nav.requests') }}
      </Button>
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="flex items-center gap-3">
          <PersonAvatar :name="request.name" />
          <div>
            <h2 class="font-semibold">{{ request.name }}</h2>
            <a
              :href="`tel:${request.phone.replace(/\s/g, '')}`"
              class="text-muted-foreground hover:text-primary flex items-center gap-1.5 text-sm"
            >
              <Phone class="size-3.5" aria-hidden="true" />{{ request.phone }}
            </a>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <Button v-if="request.isOpen" variant="outline" size="sm" @click="$emit('edit')">
            <Pencil />{{ $t('realestate.listing.editShort') }}
          </Button>
          <Button variant="outline" size="sm" @click="toggleOpen">
            {{ $t(request.isOpen ? 'realestate.request.close' : 'realestate.request.reopen') }}
          </Button>
        </div>
      </div>
      <ul class="mt-4 flex flex-wrap gap-1.5">
        <li
          v-for="text in criteria"
          :key="text"
          class="bg-muted rounded-full px-2.5 py-1 text-xs font-medium tabular-nums"
        >
          {{ text }}
        </li>
      </ul>
      <p v-if="request.note" class="text-muted-foreground mt-3 text-sm">{{ request.note }}</p>
    </div>
    <template v-if="request.isOpen">
      <h3 class="px-5 pt-4 text-sm font-semibold">
        {{ $t('realestate.request.matches') }}
        <span class="text-muted-foreground font-normal tabular-nums">
          {{ request.matches.length }}
        </span>
      </h3>
      <ul v-if="request.matches.length" class="divide-border/60 divide-y px-1">
        <MatchCard
          v-for="match in request.matches"
          :key="match.listing.id"
          :match="match"
          :viewing="viewingOf(match.listing.id)"
          @plan="$emit('plan', match.listing.id, match.listing.agentId)"
        />
      </ul>
      <EmptyState
        v-else
        :icon="SearchX"
        :title="$t('realestate.request.noMatch')"
        :description="$t('realestate.request.noMatchDesc')"
      />
    </template>
    <EmptyState
      v-else
      :title="$t('realestate.request.closedTitle')"
      :description="$t('realestate.request.closedDesc')"
    />
  </div>
</template>
