<script setup lang="ts">
import { toast } from 'vue-sonner'
import type { Listing, ListingDraft } from '../listings'
import { useRealEstateStore } from '../store'
import ListingForm from './ListingForm.vue'
import { useUndoable } from './useUndoable'

/** İlan verilirse düzenler, verilmezse yenisini açar ve sayfasına gider. */
const props = defineProps<{ listing?: Listing }>()
const open = defineModel<boolean>('open', { required: true })

const { t } = useI18n()
const router = useRouter()
const store = useRealEstateStore()
const run = useUndoable()

function save(draft: ListingDraft) {
  open.value = false
  const { listing } = props
  if (listing) {
    return run(t('realestate.toast.listingSaved', { no: listing.no }), () =>
      store.updateListing(listing.id, draft),
    )
  }
  const { no } = store.addListing(draft)
  toast.success(t('realestate.toast.listingAdded', { no }))
  return router.push({ name: 'realestate-listing', params: { no } })
}
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full gap-0 sm:max-w-md">
      <SheetHeader>
        <SheetTitle>
          {{ $t(listing ? 'realestate.listing.edit' : 'realestate.listing.new') }}
        </SheetTitle>
        <SheetDescription>{{ $t('realestate.form.desc') }}</SheetDescription>
      </SheetHeader>
      <ListingForm :initial="listing ?? null" @save="save" @cancel="open = false" />
    </SheetContent>
  </Sheet>
</template>
