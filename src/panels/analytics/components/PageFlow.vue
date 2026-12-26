<script setup lang="ts">
import { ArrowRight, LogIn, LogOut } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import type { Page } from '../sessions'
import { flowOf } from '../stats'
import { useAnalyticsStore } from '../store'
import { formatRate } from './format'

/** Sayfaya nereden gelindi, sonra nereye gidildi */
const LIMIT = 6

const props = defineProps<{ page: Page }>()
const { t } = useI18n()
const store = useAnalyticsStore()

const sides = computed(() =>
  ([-1, 1] as const).map((direction) => {
    const items = flowOf(store.current, props.page.id, direction)
    const total = items.reduce((sum, { value }) => sum + value, 0)
    return {
      key: direction === -1 ? 'before' : 'after',
      items: items.slice(0, LIMIT).map(({ id, value }) => ({
        id,
        value,
        share: (value / total) * 100,
        title: id
          ? (store.findPage(id)?.title ?? id)
          : t(`analytics.page.${direction === -1 ? 'entry' : 'exit'}`),
      })),
    }
  }),
)
</script>

<template>
  <PanelCard :title="$t('analytics.page.flow')" :subtitle="$t('analytics.page.flowDesc')">
    <div class="grid gap-6 md:grid-cols-[1fr_auto_1fr] md:items-center">
      <template v-for="(side, i) in sides" :key="side.key">
        <div v-if="i" class="flex items-center justify-center gap-3 max-md:hidden">
          <ArrowRight class="text-muted-foreground size-4" aria-hidden="true" />
          <span
            class="bg-primary/10 text-primary max-w-40 rounded-lg px-4 py-3 text-center text-sm font-semibold text-balance"
          >
            {{ page.title }}
          </span>
          <ArrowRight class="text-muted-foreground size-4" aria-hidden="true" />
        </div>
        <div>
          <h3 class="text-muted-foreground mb-2 text-xs font-medium">
            {{ $t(`analytics.page.${side.key}`) }}
          </h3>
          <ul v-if="side.items.length" class="space-y-1">
            <li
              v-for="item in side.items"
              :key="item.id ?? 'edge'"
              class="relative flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm"
            >
              <span
                class="absolute inset-y-0 left-0 rounded-md"
                :class="item.id ? 'bg-chart-1/12' : 'bg-muted'"
                :style="{ width: `${item.share}%` }"
              />
              <component
                :is="i ? LogOut : LogIn"
                v-if="!item.id"
                class="text-muted-foreground relative size-3.5 shrink-0"
                aria-hidden="true"
              />
              <RouterLink
                v-if="item.id"
                :to="{ name: 'analytics-page', params: { id: item.id } }"
                class="relative min-w-0 flex-1 truncate font-medium hover:underline"
              >
                {{ item.title }}
              </RouterLink>
              <span v-else class="relative min-w-0 flex-1 truncate">{{ item.title }}</span>
              <span class="text-muted-foreground relative text-xs tabular-nums">
                {{ formatNumber(item.value) }}
              </span>
              <span class="relative w-12 text-right font-semibold tabular-nums">
                {{ formatRate(item.share) }}
              </span>
            </li>
          </ul>
          <p v-else class="text-muted-foreground text-sm">{{ $t('analytics.noData') }}</p>
        </div>
      </template>
    </div>
  </PanelCard>
</template>
