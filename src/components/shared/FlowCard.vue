<script setup lang="ts">
import { ArrowRight, LogIn, LogOut } from 'lucide-vue-next'
import type { RouteLocationRaw } from 'vue-router'
import { formatNumber, formatPercent } from '@/lib/format'

export interface FlowItem {
  id: string
  label: string
  value: number
  to?: RouteLocationRaw
  /** Akışın başladığı ya da bittiği yer: siteye giriş, siteden çıkış gibi */
  edge?: boolean
}

/** Bir adımdan hemen önce ve sonra ne olduğu */
const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    /** Ortadaki adımın adı */
    center: string
    beforeLabel: string
    afterLabel: string
    /** Çoktan aza sıralı */
    before: readonly FlowItem[]
    after: readonly FlowItem[]
    limit?: number
  }>(),
  { subtitle: undefined, limit: 6 },
)

const sides = computed(() =>
  [
    { key: 'before', label: props.beforeLabel, items: props.before, edgeIcon: LogIn },
    { key: 'after', label: props.afterLabel, items: props.after, edgeIcon: LogOut },
  ].map((side) => {
    const total = side.items.reduce((sum, { value }) => sum + value, 0)
    return {
      ...side,
      items: side.items
        .slice(0, props.limit)
        .map((item) => ({ ...item, share: total ? (item.value / total) * 100 : 0 })),
    }
  }),
)
</script>

<template>
  <PanelCard :title="title" :subtitle="subtitle">
    <div class="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center">
      <template v-for="(side, i) in sides" :key="side.key">
        <div v-if="i" class="flex items-center justify-center gap-3 max-md:hidden">
          <ArrowRight class="text-muted-foreground size-4" aria-hidden="true" />
          <span
            class="bg-primary/10 text-primary max-w-40 rounded-lg px-4 py-3 text-center text-sm font-semibold text-balance"
          >
            {{ center }}
          </span>
          <ArrowRight class="text-muted-foreground size-4" aria-hidden="true" />
        </div>
        <div class="min-w-0">
          <h4 class="text-muted-foreground mb-2 text-xs font-medium">{{ side.label }}</h4>
          <ul v-if="side.items.length" class="space-y-1">
            <li
              v-for="item in side.items"
              :key="item.id"
              class="relative flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm"
            >
              <span
                class="absolute inset-y-0 left-0 rounded-md"
                :class="item.edge ? 'bg-muted' : 'bg-chart-1/12'"
                :style="{ width: `${item.share}%` }"
              />
              <component
                :is="side.edgeIcon"
                v-if="item.edge"
                class="text-muted-foreground relative size-3.5 shrink-0"
                aria-hidden="true"
              />
              <RouterLink
                v-if="item.to"
                :to="item.to"
                class="relative min-w-0 flex-1 truncate font-medium hover:underline"
              >
                {{ item.label }}
              </RouterLink>
              <span
                v-else
                class="relative min-w-0 flex-1 truncate"
                :class="!item.edge && 'font-medium'"
              >
                {{ item.label }}
              </span>
              <span class="text-muted-foreground relative text-xs tabular-nums">
                {{ formatNumber(item.value) }}
              </span>
              <span class="relative w-12 text-right font-semibold tabular-nums">
                {{ formatPercent(item.share) }}
              </span>
            </li>
          </ul>
          <p v-else class="text-muted-foreground text-sm">{{ $t('common.noData') }}</p>
        </div>
      </template>
    </div>
  </PanelCard>
</template>
