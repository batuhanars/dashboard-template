<script setup lang="ts">
import { SUMMARY_MAX } from './useArticle'

/** Arama motorunda görünecek başlık, adres ve özet. */
defineProps<{ title: string; slug: string }>()
defineEmits<{ slug: [text: string]; tidy: [] }>()
const summary = defineModel<string>('summary', { required: true })

const SITE = 'example.com'
const id = useId()
</script>

<template>
  <PanelCard
    :title="$t('uiKit.editor.search.title')"
    :subtitle="$t('uiKit.editor.search.desc')"
    content-class="space-y-4"
  >
    <div class="bg-muted/50 rounded-lg p-3.5">
      <p class="text-muted-foreground truncate text-xs">{{ SITE }} › blog › {{ slug }}</p>
      <p class="text-primary mt-1 line-clamp-2 text-base leading-snug font-medium">
        {{ title || $t('uiKit.editor.untitled') }}
      </p>
      <p class="text-muted-foreground mt-1 line-clamp-3 text-xs leading-relaxed">
        {{ summary || $t('uiKit.editor.search.noSummary') }}
      </p>
    </div>
    <div class="space-y-1.5">
      <Label :for="`${id}-slug`">{{ $t('uiKit.editor.search.slug') }}</Label>
      <Input
        :id="`${id}-slug`"
        :model-value="slug"
        spellcheck="false"
        autocapitalize="off"
        @update:model-value="$emit('slug', String($event))"
        @blur="$emit('tidy')"
      />
    </div>
    <div class="space-y-1.5">
      <div class="flex items-baseline justify-between">
        <Label :for="`${id}-summary`">{{ $t('uiKit.editor.search.summary') }}</Label>
        <span class="text-muted-foreground text-xs tabular-nums">
          {{ summary.length }}/{{ SUMMARY_MAX }}
        </span>
      </div>
      <TextArea :id="`${id}-summary`" v-model="summary" rows="3" :maxlength="SUMMARY_MAX" />
    </div>
  </PanelCard>
</template>
