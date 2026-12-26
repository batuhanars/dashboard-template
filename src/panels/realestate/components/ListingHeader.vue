<script setup lang="ts">
import { CalendarPlus, Handshake, Pencil } from 'lucide-vue-next'
import type { Listing } from '../listings'
import { useRealEstateStore } from '../store'
import CloseDealForm from './CloseDealForm.vue'
import ListingSheet from './ListingSheet.vue'
import ListingStatusBadge from './ListingStatusBadge.vue'
import { useUndoable } from './useUndoable'

const props = defineProps<{ listing: Listing }>()
defineEmits<{ plan: [] }>()

const { t } = useI18n()
const store = useRealEstateStore()
const run = useUndoable()
const editing = ref(false)
const closing = ref(false)

function toggleReserved() {
  const { id, no, status } = props.listing
  const isReserved = status !== 'reserved'
  run(t(`realestate.toast.${isReserved ? 'reserved' : 'reopened'}`, { no }), () =>
    store.setReserved(id, isReserved),
  )
}
function close(price: number) {
  const { id, no, purpose } = props.listing
  closing.value = false
  run(t(`realestate.toast.closed.${purpose}`, { no }), () => store.closeListing(id, price))
}
</script>

<template>
  <header>
    <BackLink to="realestate-listings">{{ $t('realestate.nav.listings') }}</BackLink>
    <div class="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <div>
        <div class="flex flex-wrap items-center gap-2.5">
          <h1 class="text-xl font-bold tracking-tight">{{ listing.title }}</h1>
          <ListingStatusBadge :listing="listing" />
        </div>
        <p class="text-muted-foreground mt-0.5 text-sm tabular-nums">
          {{ $t('realestate.listing.no', { no: listing.no }) }} · {{ listing.neighborhood }},
          {{ listing.district }}
        </p>
      </div>
      <div v-if="listing.status !== 'closed'" class="flex flex-wrap gap-2">
        <Button variant="outline" @click="editing = true">
          <Pencil />{{ $t('realestate.listing.editShort') }}
        </Button>
        <Button variant="outline" @click="toggleReserved">
          {{
            $t(
              listing.status === 'reserved'
                ? 'realestate.listing.reopen'
                : 'realestate.listing.reserve',
            )
          }}
        </Button>
        <Button v-if="listing.status === 'active'" variant="outline" @click="$emit('plan')">
          <CalendarPlus />{{ $t('realestate.viewing.plan') }}
        </Button>
        <Button @click="closing = true">
          <Handshake />{{ $t(`realestate.deal.close.${listing.purpose}`) }}
        </Button>
      </div>
    </div>
    <ListingSheet v-model:open="editing" :listing="listing" />
    <Sheet v-model:open="closing">
      <SheetContent class="w-full sm:max-w-sm">
        <SheetHeader>
          <SheetTitle>{{ $t(`realestate.deal.close.${listing.purpose}`) }}</SheetTitle>
          <SheetDescription>{{ $t('realestate.deal.desc') }}</SheetDescription>
        </SheetHeader>
        <CloseDealForm :listing="listing" @save="close" @cancel="closing = false" />
      </SheetContent>
    </Sheet>
  </header>
</template>
