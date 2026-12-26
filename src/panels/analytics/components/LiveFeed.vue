<script setup lang="ts">
import { Eye, LogIn, PackageCheck, ShoppingCart } from 'lucide-vue-next'
import dayjs from 'dayjs'
import { turkeyProvinces } from '@/lib/turkey-provinces'
import { useAnalyticsStore } from '../store'
import type { LiveEvent } from './useLiveVisitors'

defineProps<{ events: readonly LiveEvent[] }>()
const store = useAnalyticsStore()

const look = {
  enter: { icon: LogIn, tone: 'bg-chart-1/12 text-chart-1' },
  view: { icon: Eye, tone: 'bg-muted text-muted-foreground' },
  cart: { icon: ShoppingCart, tone: 'bg-chart-2/12 text-chart-2' },
  purchase: { icon: PackageCheck, tone: 'bg-chart-3/12 text-chart-3' },
}
const provinceName = (plate: number) =>
  turkeyProvinces.find((province) => province.plate === plate)?.name ?? ''
</script>

<template>
  <PanelCard :title="$t('analytics.live.feed')" :subtitle="$t('analytics.live.feedDesc')" flush>
    <ul class="overflow-hidden border-t">
      <TransitionGroup
        move-class="transition-transform duration-300 motion-reduce:transition-none"
        enter-from-class="opacity-0 -translate-y-3"
        enter-active-class="transition duration-300 motion-reduce:transition-none"
      >
        <li
          v-for="event in events"
          :key="event.id"
          class="border-border/60 flex items-center gap-3 border-b px-5 py-2.5 last:border-b-0"
        >
          <span
            class="flex size-8 shrink-0 items-center justify-center rounded-lg"
            :class="look[event.kind].tone"
          >
            <component :is="look[event.kind].icon" class="size-4" aria-hidden="true" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium">
              {{ $t(`analytics.live.event.${event.kind}`) }}
              <span class="text-muted-foreground font-normal">
                · {{ store.findPage(event.visitor.pageId)?.title }}
              </span>
            </p>
            <p class="text-muted-foreground truncate text-xs">
              {{ provinceName(event.visitor.province) }} ·
              {{ $t(`analytics.channel.${event.visitor.channel}`) }} ·
              {{ $t(`analytics.device.${event.visitor.device}`) }}
            </p>
          </div>
          <time class="text-muted-foreground shrink-0 text-xs tabular-nums">
            {{ dayjs(event.at).format('HH:mm:ss') }}
          </time>
        </li>
      </TransitionGroup>
    </ul>
  </PanelCard>
</template>
