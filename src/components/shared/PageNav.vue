<script setup lang="ts">
import { ChevronLeft, ChevronRight, Ellipsis } from 'lucide-vue-next'
import {
  PaginationEllipsis,
  PaginationList,
  PaginationListItem,
  PaginationNext,
  PaginationPrev,
  PaginationRoot,
} from 'reka-ui'

/** Numaralı sayfalama; ilk sayfa 1'dir. DataTable kendi sayfalamasını çizer. */
defineProps<{ pageCount: number; disabled?: boolean }>()
const page = defineModel<number>({ required: true })

const ITEM_CLASS =
  'hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring/50 flex size-7 items-center justify-center rounded-md text-sm tabular-nums transition-colors outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-40 sm:size-8'
</script>

<template>
  <PaginationRoot
    v-model:page="page"
    :total="pageCount"
    :items-per-page="1"
    :sibling-count="1"
    :disabled="disabled"
    show-edges
    :aria-label="$t('common.pages')"
  >
    <PaginationList v-slot="{ items }" class="flex flex-wrap items-center gap-1">
      <PaginationPrev :class="ITEM_CLASS" :aria-label="$t('common.previousPage')">
        <ChevronLeft class="size-4" />
      </PaginationPrev>
      <template v-for="(item, index) in items" :key="index">
        <PaginationListItem
          v-if="item.type === 'page'"
          :value="item.value"
          :aria-label="`${$t('common.page')} ${item.value}`"
          :class="[
            ITEM_CLASS,
            'data-[selected]:bg-primary data-[selected]:text-primary-foreground font-medium',
          ]"
        >
          {{ item.value }}
        </PaginationListItem>
        <PaginationEllipsis
          v-else
          :index="index"
          class="flex size-7 items-center justify-center sm:size-8"
        >
          <Ellipsis class="text-muted-foreground size-4" />
        </PaginationEllipsis>
      </template>
      <PaginationNext :class="ITEM_CLASS" :aria-label="$t('common.nextPage')">
        <ChevronRight class="size-4" />
      </PaginationNext>
    </PaginationList>
  </PaginationRoot>
</template>
