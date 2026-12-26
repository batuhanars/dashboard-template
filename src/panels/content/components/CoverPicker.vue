<script setup lang="ts">
import { ImagePlus, X } from 'lucide-vue-next'
import { foldText } from '@/lib/search'
import { useContentStore } from '../store'
import UploadButton from './UploadButton.vue'

/** Kapak resmini galeriden seçtirir. */
const coverId = defineModel<string | null>({ required: true })
const store = useContentStore()
const open = ref(false)
const search = ref('')
const cover = computed(() => store.findMedia(coverId.value))
const found = computed(() => {
  const query = foldText(search.value.trim())
  return store.media.filter(({ name, alt }) => foldText(`${name} ${alt}`).includes(query))
})

function pick(id: string) {
  coverId.value = id
  open.value = false
}
</script>

<template>
  <div class="space-y-1.5">
    <p class="text-sm font-medium">{{ $t('content.posts.cover') }}</p>
    <ModalDialog
      v-model:open="open"
      size="lg"
      :title="$t('content.media.pick')"
      :description="$t('content.media.pickDesc')"
    >
      <template #trigger>
        <button
          type="button"
          class="focus-visible:ring-ring/50 group relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg border outline-none focus-visible:ring-3"
          :class="!cover && 'hover:bg-muted/50 border-dashed'"
          :aria-label="$t(cover ? 'content.posts.changeCover' : 'content.posts.addCover')"
        >
          <template v-if="cover">
            <img :src="cover.src" :alt="cover.alt" class="size-full object-cover" />
            <span
              class="absolute inset-0 flex items-center justify-center bg-black/50 text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              {{ $t('content.posts.changeCover') }}
            </span>
          </template>
          <span v-else class="text-muted-foreground flex flex-col items-center gap-1.5 text-sm">
            <ImagePlus class="size-5" aria-hidden="true" />{{ $t('content.posts.addCover') }}
          </span>
        </button>
      </template>
      <div class="mb-4 flex flex-wrap gap-2">
        <Input
          v-model="search"
          type="search"
          class="min-w-40 flex-1"
          :placeholder="$t('content.media.search')"
          :aria-label="$t('content.media.search')"
        />
        <UploadButton variant="outline" @added="pick($event.id)" />
      </div>
      <ul v-if="found.length" class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <li v-for="item in found" :key="item.id">
          <button
            type="button"
            class="hover:border-primary focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:ring-primary/30 block w-full overflow-hidden rounded-lg border outline-none focus-visible:ring-3 aria-pressed:ring-3"
            :aria-pressed="item.id === coverId"
            @click="pick(item.id)"
          >
            <img
              :src="item.src"
              :alt="item.alt || item.name"
              loading="lazy"
              class="aspect-3/2 w-full object-cover"
            />
          </button>
        </li>
      </ul>
      <EmptyState v-else :title="$t('common.noRecords')" />
    </ModalDialog>
    <button
      v-if="cover"
      type="button"
      class="text-muted-foreground hover:text-foreground flex items-center gap-1 text-xs"
      @click="coverId = null"
    >
      <X class="size-3" aria-hidden="true" />{{ $t('common.image.remove') }}
    </button>
  </div>
</template>
