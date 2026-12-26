<script setup lang="ts">
import { ImageOff, Search } from 'lucide-vue-next'
import MediaCard from './components/MediaCard.vue'
import MediaDetail from './components/MediaDetail.vue'
import PageHeading from './components/PageHeading.vue'
import UploadButton from './components/UploadButton.vue'
import { useGalleryPage } from './components/useGalleryPage'
import { useUndoable } from './components/useUndoable'
import { formatBytes, type Media } from './media'
import { useContentStore } from './store'

const { t, locale } = useI18n()
const store = useContentStore()
const run = useUndoable()
const { tab, search, items, counts, totalBytes, selected, select } = useGalleryPage()

const tabs = computed(() =>
  counts.value.map((item) => ({ ...item, label: t(`content.media.tab.${item.value}`) })),
)
const subtitle = computed(() =>
  t(
    'content.media.subtitle',
    { count: store.media.length, size: formatBytes(totalBytes.value, locale.value) },
    store.media.length,
  ),
)

function save(id: string, changes: Pick<Media, 'name' | 'alt'>) {
  run(t('content.media.saved'), () => store.updateMedia(id, changes))
  select()
}
function remove({ id, name }: Media) {
  select()
  run(t('content.media.removed', { name }), () => store.removeMedia(id))
}
</script>

<template>
  <div class="space-y-5">
    <PageHeading :title="$t('content.nav.gallery')" :subtitle="subtitle">
      <UploadButton />
    </PageHeading>
    <FolderTabs v-model="tab" :items="tabs">
      <PanelCard content-class="space-y-5">
        <div class="relative sm:max-w-xs">
          <Search
            class="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            v-model="search"
            type="search"
            class="pl-9"
            :placeholder="$t('content.media.search')"
            :aria-label="$t('content.media.search')"
          />
        </div>
        <ul
          v-if="items.length"
          class="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
        >
          <li v-for="item in items" :key="item.id">
            <MediaCard :item="item" @open="select(item.id)" />
          </li>
        </ul>
        <EmptyState
          v-else
          :icon="ImageOff"
          :title="$t('content.media.empty')"
          :description="$t('content.media.emptyDesc')"
        />
      </PanelCard>
    </FolderTabs>
    <Sheet :open="!!selected" @update:open="!$event && select()">
      <SheetContent class="w-full gap-0 sm:max-w-md" :aria-describedby="undefined">
        <SheetHeader>
          <SheetTitle>{{ $t('content.media.detail') }}</SheetTitle>
        </SheetHeader>
        <MediaDetail
          v-if="selected"
          :key="selected.id"
          :item="selected"
          @save="save(selected.id, $event)"
          @remove="remove(selected)"
        />
      </SheetContent>
    </Sheet>
  </div>
</template>
