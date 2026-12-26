<script setup lang="ts">
import { menuOf, type SitePage } from '../pages'

/** Ziyaretçinin gördüğü site menüsü: yalnızca yayında ve menüde olan sayfalar. */
const props = defineProps<{ pages: readonly SitePage[] }>()
const menu = computed(() => menuOf(props.pages))
</script>

<template>
  <PanelCard :title="$t('content.pages.preview')" :subtitle="$t('content.pages.previewDesc')">
    <div class="overflow-hidden rounded-lg border">
      <div class="bg-muted/60 flex items-center gap-1.5 border-b px-3 py-2" aria-hidden="true">
        <span v-for="dot in 3" :key="dot" class="bg-muted-foreground/30 size-2 rounded-full" />
        <span class="bg-background text-muted-foreground ml-2 flex-1 rounded px-2 py-0.5 text-xs">
          example.com
        </span>
      </div>
      <ul v-if="menu.length" class="space-y-3 p-4 text-sm">
        <li v-for="{ page, children } in menu" :key="page.id">
          <p class="font-semibold">{{ page.title }}</p>
          <ul v-if="children.length" class="mt-1.5 space-y-1.5 border-l pl-3">
            <li v-for="child in children" :key="child.id" class="text-muted-foreground">
              {{ child.title }}
            </li>
          </ul>
        </li>
      </ul>
      <EmptyState v-else :title="$t('content.pages.emptyMenu')" />
    </div>
  </PanelCard>
</template>
