<script setup lang="ts">
import { formatDayMonth } from '@/lib/format'
import { useListingText } from './useListingText'
import type { RequestSummary } from './useRequestsPage'

defineProps<{ requests: readonly RequestSummary[]; selectedId?: string }>()
defineEmits<{ select: [id: string] }>()
const { priceText } = useListingText()
</script>

<template>
  <ul v-if="requests.length" class="divide-border/60 divide-y">
    <li v-for="request in requests" :key="request.id">
      <button
        type="button"
        class="hover:bg-muted/50 focus-visible:ring-ring/50 w-full px-4 py-3 text-left text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
        :class="request.id === selectedId && 'lg:bg-primary/5'"
        :aria-current="request.id === selectedId || undefined"
        @click="$emit('select', request.id)"
      >
        <span class="flex items-baseline justify-between gap-3">
          <span class="truncate font-medium">{{ request.name }}</span>
          <span class="text-muted-foreground shrink-0 text-xs">
            {{ formatDayMonth(request.createdAt) }}
          </span>
        </span>
        <span class="text-muted-foreground mt-0.5 block truncate text-xs tabular-nums">
          {{ $t(`realestate.kind.${request.kind}`) }} ·
          {{
            $t('realestate.request.upTo', { price: priceText(request.maxPrice, request.purpose) })
          }}
        </span>
        <span
          v-if="request.isOpen"
          class="mt-1 block text-xs font-medium"
          :class="request.matches.length ? 'text-primary' : 'text-muted-foreground'"
        >
          {{
            request.matches.length
              ? $t('realestate.request.matchCount', request.matches.length)
              : $t('realestate.request.noMatch')
          }}
        </span>
      </button>
    </li>
  </ul>
  <EmptyState v-else :title="$t('common.noRecords')" />
</template>
