<script setup lang="ts">
import { TrendingDown } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import type { Step } from '../sessions'
import type { funnelOf } from '../stats'
import { formatRate } from './format'

/** Satın alma yolu: sütunlar basamaklara ulaşanları, aradaki eğim kaybı gösterir. */
const MIN_HEIGHT = 2

const props = defineProps<{ steps: ReturnType<typeof funnelOf> }>()
const selected = defineModel<Step>('selected', { required: true })

const heightOf = (share: number) => Math.max(MIN_HEIGHT, share)
/** Bir sütunun tepesinden sonrakinin tepesine inen yamuk */
const slope = (i: number) => {
  const from = 100 - heightOf(props.steps[i]?.share ?? 0)
  const to = 100 - heightOf(props.steps[i + 1]?.share ?? 0)
  return `polygon(0 ${from}%, 100% ${to}%, 100% 100%, 0 100%)`
}
</script>

<template>
  <PanelCard
    :title="$t('analytics.funnel.title')"
    :subtitle="$t('analytics.funnel.desc')"
    flush
    class="overflow-hidden"
  >
    <div class="relative overflow-x-auto border-t">
      <ol class="grid min-w-[44rem] grid-cols-5 divide-x">
        <li
          v-for="(item, i) in steps"
          :key="item.step"
          class="flex flex-col"
          :class="item.step === selected && 'bg-primary/5'"
        >
          <div class="px-4 pt-4">
            <p class="text-muted-foreground text-xs font-medium">
              {{ i + 1 }}. {{ $t(`analytics.step.${item.step}`) }}
            </p>
            <p class="mt-1 text-xl font-bold tabular-nums">
              <AnimatedNumber :value="item.count" :format="formatNumber" />
            </p>
            <p class="text-muted-foreground text-xs tabular-nums">{{ formatRate(item.share) }}</p>
          </div>
          <div class="mt-4 flex h-44" aria-hidden="true">
            <span class="flex w-2/5 items-end">
              <span
                class="bg-chart-1 w-full rounded-t-sm transition-[height] duration-500"
                :style="{ height: `${heightOf(item.share)}%` }"
              />
            </span>
            <span
              v-if="i < steps.length - 1"
              class="bg-chart-1/15 flex-1 transition-[clip-path] duration-500"
              :style="{ clipPath: slope(i) }"
            />
          </div>
          <button
            v-if="item.lost !== null && item.lostShare !== null"
            type="button"
            class="hover:bg-muted/60 focus-visible:ring-ring/50 flex w-full flex-1 items-center gap-2 border-t px-4 py-3 text-left text-xs outline-none focus-visible:ring-3 focus-visible:ring-inset"
            :aria-pressed="item.step === selected"
            @click="selected = item.step"
          >
            <TrendingDown class="text-destructive size-4 shrink-0" aria-hidden="true" />
            <span>
              <span class="block font-semibold tabular-nums">
                {{ $t('analytics.funnel.left', { share: formatRate(item.lostShare) }) }}
              </span>
              <span class="text-muted-foreground tabular-nums">
                {{ $t('analytics.sessionCount', { count: formatNumber(item.lost) }, item.lost) }}
              </span>
            </span>
          </button>
          <p
            v-else
            class="text-success flex flex-1 items-center border-t px-4 py-3 text-xs font-semibold"
          >
            {{ $t('analytics.funnel.done') }}
          </p>
        </li>
      </ol>
    </div>
  </PanelCard>
</template>
