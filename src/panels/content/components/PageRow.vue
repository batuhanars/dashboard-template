<script setup lang="ts">
import { ChevronDown, ChevronUp, CornerDownRight, FileText, House, Trash2 } from 'lucide-vue-next'
import { PUBLISH_TONES } from '@/components/editor/publish-status'
import type { SitePage } from '../pages'

defineProps<{ page: SitePage; isChild?: boolean; canGoUp: boolean; canGoDown: boolean }>()
defineEmits<{ move: [step: -1 | 1]; menu: [isInMenu: boolean]; remove: [] }>()
</script>

<template>
  <div
    class="hover:bg-muted/40 flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-3 transition-colors"
    :class="isChild && 'pl-10'"
  >
    <component
      :is="page.isHome ? House : isChild ? CornerDownRight : FileText"
      class="text-muted-foreground size-4 shrink-0"
      aria-hidden="true"
    />
    <div class="min-w-32 flex-1">
      <RouterLink
        :to="{ name: 'content-page', params: { id: page.id } }"
        class="hover:text-primary text-sm font-medium"
      >
        {{ page.title }}
      </RouterLink>
      <p class="text-muted-foreground truncate text-xs">/{{ page.slug }}</p>
    </div>
    <StatusBadge :tone="PUBLISH_TONES[page.isPublished ? 'published' : 'draft']">
      {{ $t(`editor.status.${page.isPublished ? 'published' : 'draft'}`) }}
    </StatusBadge>
    <div class="flex items-center gap-1">
      <Switch
        class="mr-2"
        :model-value="page.isInMenu"
        :aria-label="$t('content.pages.menuFor', { title: page.title })"
        :data-tip="$t('content.pages.showInMenu')"
        @update:model-value="$emit('menu', $event)"
      />
      <Button
        variant="ghost"
        size="icon-sm"
        :disabled="!canGoUp"
        :aria-label="$t('content.pages.moveUp', { title: page.title })"
        @click="$emit('move', -1)"
      >
        <ChevronUp />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        :disabled="!canGoDown"
        :aria-label="$t('content.pages.moveDown', { title: page.title })"
        @click="$emit('move', 1)"
      >
        <ChevronDown />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        class="text-muted-foreground hover:text-destructive"
        :disabled="page.isHome"
        :aria-label="$t('content.pages.removeNamed', { title: page.title })"
        @click="$emit('remove')"
      >
        <Trash2 />
      </Button>
    </div>
  </div>
</template>
