<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import type { PageRow } from '../stats'

const props = defineProps<{ pages: readonly PageRow[] }>()
const max = computed(() => props.pages[0]?.views || 1)
</script>

<template>
  <PanelCard
    :title="$t('analytics.overview.topPages')"
    :subtitle="$t('analytics.overview.topPagesDesc')"
    flush
    content-class="pb-3"
  >
    <template #actions>
      <Button as-child variant="ghost" size="sm" class="-mr-2">
        <RouterLink :to="{ name: 'analytics-pages' }">
          {{ $t('analytics.overview.seeAll') }}<ArrowRight />
        </RouterLink>
      </Button>
    </template>
    <ul v-if="pages.length" class="space-y-1 px-3">
      <li v-for="page in pages" :key="page.id">
        <RouterLink
          :to="{ name: 'analytics-page', params: { id: page.id } }"
          class="focus-visible:ring-ring/50 group relative flex items-center gap-3 rounded-md px-2 py-2 text-sm outline-none focus-visible:ring-3"
        >
          <span
            class="bg-chart-1/12 group-hover:bg-chart-1/20 absolute inset-y-0 left-0 rounded-md transition-[width,background-color] duration-300"
            :style="{ width: `${(page.views / max) * 100}%` }"
          />
          <span class="relative min-w-0 flex-1">
            <span class="block truncate font-medium">{{ page.title }}</span>
            <span class="text-muted-foreground block truncate text-xs">{{ page.path }}</span>
          </span>
          <span class="relative font-semibold tabular-nums">{{ formatNumber(page.views) }}</span>
        </RouterLink>
      </li>
    </ul>
    <EmptyState v-else :title="$t('analytics.noData')" />
  </PanelCard>
</template>
