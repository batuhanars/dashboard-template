<script setup lang="ts">
import { ImageOff } from 'lucide-vue-next'
import type { PostRow } from '../posts'
import { useContentStore } from '../store'

/** Küçük kapak, başlık ve etiketler. */
const props = defineProps<{ post: PostRow }>()
const store = useContentStore()
const cover = computed(() => store.findMedia(props.post.coverId))
</script>

<template>
  <div class="flex items-center gap-3 sm:min-w-64">
    <img
      v-if="cover"
      :src="cover.src"
      alt=""
      width="60"
      height="40"
      class="h-10 w-15 shrink-0 rounded-md border object-cover"
    />
    <span
      v-else
      class="bg-muted text-muted-foreground flex h-10 w-15 shrink-0 items-center justify-center rounded-md"
    >
      <ImageOff class="size-4" aria-hidden="true" />
    </span>
    <div class="min-w-0">
      <RouterLink
        :to="{ name: 'content-post', params: { id: post.id } }"
        class="hover:text-primary line-clamp-2 font-medium whitespace-normal"
      >
        {{ post.title }}
      </RouterLink>
      <p v-if="post.tags.length" class="text-muted-foreground truncate text-xs">
        {{ post.tags.join(', ') }}
      </p>
    </div>
  </div>
</template>
