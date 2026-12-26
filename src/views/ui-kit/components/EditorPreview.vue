<script setup lang="ts">
import RichTextEditor from '@/components/editor/RichTextEditor.vue'

/** Yazının okura görünecek hâli. */
const props = defineProps<{
  title: string
  html: string
  category: string
  tags: string[]
  cover: File | null
}>()
const coverUrl = useObjectUrl(() => props.cover)
</script>

<template>
  <PanelCard>
    <article class="mx-auto max-w-2xl py-4 sm:py-8">
      <p class="text-primary text-xs font-semibold">{{ category }}</p>
      <h2 class="mt-2 text-3xl leading-tight font-bold tracking-tight text-balance">
        {{ title || $t('uiKit.editor.untitled') }}
      </h2>
      <img
        v-if="coverUrl"
        :src="coverUrl"
        alt=""
        class="mt-6 aspect-video w-full rounded-xl object-cover"
      />
      <RichTextEditor class="mt-6" :model-value="html" :label="title" readonly />
      <ul v-if="tags.length" class="mt-8 flex flex-wrap gap-1.5 border-t pt-5">
        <li v-for="tag in tags" :key="tag" class="bg-muted rounded px-2 py-1 text-xs font-medium">
          {{ tag }}
        </li>
      </ul>
    </article>
  </PanelCard>
</template>
