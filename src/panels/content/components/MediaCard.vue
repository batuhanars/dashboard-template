<script setup lang="ts">
import { TriangleAlert } from 'lucide-vue-next'
import { formatBytes } from '../media'
import type { MediaRow } from './useGalleryPage'

defineProps<{ item: MediaRow }>()
defineEmits<{ open: [] }>()
</script>

<template>
  <button
    type="button"
    class="group focus-visible:ring-ring/50 hover:border-primary/50 block w-full overflow-hidden rounded-xl border text-left transition-colors outline-none focus-visible:ring-3"
    @click="$emit('open')"
  >
    <span class="relative block overflow-hidden">
      <img
        :src="item.src"
        :alt="item.alt"
        :width="item.width"
        :height="item.height"
        loading="lazy"
        class="aspect-3/2 w-full object-cover transition-transform duration-300 group-hover:scale-103 motion-reduce:transition-none"
      />
      <span
        v-if="!item.alt"
        class="bg-card text-warning absolute top-2 left-2 flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium shadow-xs"
      >
        <TriangleAlert class="size-3" aria-hidden="true" />{{ $t('content.media.noAlt') }}
      </span>
    </span>
    <span class="block px-3 py-2.5">
      <span class="block truncate text-sm font-medium">{{ item.name }}</span>
      <span class="text-muted-foreground mt-0.5 flex justify-between gap-2 text-xs">
        <span>{{ formatBytes(item.bytes, $i18n.locale) }}</span>
        <span>
          {{
            item.uses.length
              ? $t('content.media.usedIn', item.uses.length)
              : $t('content.media.notUsed')
          }}
        </span>
      </span>
    </span>
  </button>
</template>
