<script setup lang="ts" generic="T extends string">
import { TrendingDown } from 'lucide-vue-next'
import { formatNumber, formatPercent } from '@/lib/format'
import { funnelStages } from '@/lib/funnel'

/** Dönüşüm hunisi: sütunlar basamaklara ulaşanları, aradaki eğim kaybı gösterir. */
const props = defineProps<{
  title: string
  subtitle?: string
  steps: readonly { id: T; label: string; count: number }[]
  /** Kaybın altındaki sayı: "204 ziyaret" gibi */
  formatLost?: (count: number) => string
  /** Kayıp hücreleri düğme olur, seçilen basamak `selected` ile izlenir. */
  selectable?: boolean
}>()
const selected = defineModel<T | null>('selected', { default: null })

const MIN_HEIGHT = 2
const STEP_WIDTH_REM = 8.8

const stages = computed(() => {
  const values = funnelStages(props.steps.map(({ count }) => count))
  return props.steps.flatMap((step, i) => {
    const value = values[i]
    return value ? [{ ...step, ...value }] : []
  })
})
const columns = computed(() => ({
  gridTemplateColumns: `repeat(${props.steps.length}, minmax(0, 1fr))`,
  minWidth: `${props.steps.length * STEP_WIDTH_REM}rem`,
}))

const heightOf = (share: number) => Math.max(MIN_HEIGHT, share)
/** Bir sütunun tepesinden sonrakinin tepesine inen yamuk */
const slope = (i: number) => {
  const from = 100 - heightOf(stages.value[i]?.share ?? 0)
  const to = 100 - heightOf(stages.value[i + 1]?.share ?? 0)
  return `polygon(0 ${from}%, 100% ${to}%, 100% 100%, 0 100%)`
}
</script>

<template>
  <PanelCard :title="title" :subtitle="subtitle" flush class="overflow-hidden">
    <div class="relative overflow-x-auto border-t">
      <ol class="grid divide-x" :style="columns">
        <li
          v-for="(item, i) in stages"
          :key="item.id"
          class="flex flex-col"
          :class="selectable && item.id === selected && 'bg-primary/5'"
        >
          <div class="px-4 pt-4">
            <p class="text-muted-foreground text-xs font-medium">{{ i + 1 }}. {{ item.label }}</p>
            <p class="mt-1 text-xl font-bold tabular-nums">
              <AnimatedNumber :value="item.count" />
            </p>
            <p class="text-muted-foreground text-xs tabular-nums">
              {{ formatPercent(item.share) }}
            </p>
          </div>
          <div class="mt-4 flex h-44" aria-hidden="true">
            <span class="flex w-2/5 items-end">
              <span
                class="bg-chart-1 w-full rounded-t-sm transition-[height] duration-500"
                :style="{ height: `${heightOf(item.share)}%` }"
              />
            </span>
            <span
              v-if="i < stages.length - 1"
              class="bg-chart-1/15 flex-1 transition-[clip-path] duration-500"
              :style="{ clipPath: slope(i) }"
            />
          </div>
          <component
            :is="selectable ? 'button' : 'div'"
            v-if="item.lost !== null && item.lostShare !== null"
            :type="selectable ? 'button' : undefined"
            class="flex w-full flex-1 items-center gap-2 border-t px-4 py-3 text-left text-xs"
            :class="
              selectable &&
              'hover:bg-muted/60 focus-visible:ring-ring/50 outline-none focus-visible:ring-3 focus-visible:ring-inset'
            "
            :aria-pressed="selectable ? item.id === selected : undefined"
            @click="selectable && (selected = item.id)"
          >
            <TrendingDown class="text-destructive size-4 shrink-0" aria-hidden="true" />
            <span>
              <span class="block font-semibold tabular-nums">
                {{ $t('common.funnel.left', { share: formatPercent(item.lostShare) }) }}
              </span>
              <span class="text-muted-foreground tabular-nums">
                {{ (formatLost ?? formatNumber)(item.lost) }}
              </span>
            </span>
          </component>
          <p
            v-else
            class="text-success flex flex-1 items-center border-t px-4 py-3 text-xs font-semibold"
          >
            {{ $t('common.funnel.done') }}
          </p>
        </li>
      </ol>
    </div>
  </PanelCard>
</template>
