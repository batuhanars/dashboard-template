<script setup lang="ts">
import { Pause, Play } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'

/** Şu an sitede olanlar ve son yarım saatin dakikaları */
const props = defineProps<{ count: number; minutes: readonly number[] }>()
const isPaused = defineModel<boolean>('paused', { required: true })
const max = computed(() => Math.max(1, ...props.minutes))
</script>

<template>
  <PanelCard>
    <div class="flex items-start justify-between gap-3">
      <div>
        <p class="text-muted-foreground flex items-center gap-2 text-sm font-medium">
          <span class="relative flex size-2.5">
            <span
              v-if="!isPaused"
              class="bg-chart-success absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:hidden"
            />
            <span
              class="relative inline-flex size-2.5 rounded-full"
              :class="isPaused ? 'bg-chart-muted' : 'bg-chart-success'"
            />
          </span>
          {{ $t(isPaused ? 'analytics.live.paused' : 'analytics.live.now') }}
        </p>
        <p class="mt-1 text-5xl font-bold tracking-tight tabular-nums">
          <AnimatedNumber :value="count" />
        </p>
      </div>
      <Button variant="outline" size="sm" @click="isPaused = !isPaused">
        <Play v-if="isPaused" /><Pause v-else />
        {{ $t(isPaused ? 'analytics.live.resume' : 'analytics.live.pause') }}
      </Button>
    </div>
    <p class="text-muted-foreground mt-6 text-xs">{{ $t('analytics.live.perMinute') }}</p>
    <div class="mt-2 flex h-24 items-end gap-0.5 sm:gap-1">
      <span
        v-for="(value, i) in minutes"
        :key="i"
        class="flex-1 rounded-t-sm transition-[height] duration-300"
        :class="i === minutes.length - 1 ? 'bg-chart-1' : 'bg-chart-1/40'"
        :style="{ height: `${Math.max(2, (value / max) * 100)}%` }"
        :data-tip="
          $t('analytics.live.minute', {
            minutes: minutes.length - 1 - i,
            count: formatNumber(value),
          })
        "
      />
    </div>
    <p class="text-muted-foreground mt-1.5 flex justify-between text-[0.625rem]">
      <span>{{ $t('analytics.live.ago', { count: minutes.length }) }}</span>
      <span>{{ $t('analytics.live.thisMinute') }}</span>
    </p>
  </PanelCard>
</template>
