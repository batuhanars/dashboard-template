<script setup lang="ts">
import { LoaderCircle } from 'lucide-vue-next'
import { formatShare } from '@/lib/format'
import type { Tone } from '@/lib/tones'
import DemoState from './DemoState.vue'

const BARS: { key: string; value: number; tone: Tone }[] = [
  { key: 'upload', value: 72, tone: 'info' },
  { key: 'storage', value: 91, tone: 'warning' },
  { key: 'tasks', value: 100, tone: 'success' },
]
</script>

<template>
  <div class="grid gap-x-8 gap-y-5 sm:grid-cols-3">
    <DemoState :label="$t('gallery.state.bar')">
      <div v-for="bar in BARS" :key="bar.key" class="space-y-1.5 pb-2">
        <div class="flex justify-between text-xs">
          <span class="font-medium">{{ $t(`gallery.demo.progress.${bar.key}`) }}</span>
          <span class="text-muted-foreground tabular-nums">{{ formatShare(bar.value) }}</span>
        </div>
        <ProgressBar
          :value="bar.value"
          :tone="bar.tone"
          :label="$t(`gallery.demo.progress.${bar.key}`)"
        />
      </div>
    </DemoState>
    <DemoState :label="$t('gallery.feedback.skeleton')">
      <div class="flex items-center gap-3">
        <Skeleton class="size-10 rounded-full" />
        <div class="flex-1 space-y-2">
          <Skeleton class="h-3.5 w-2/3" />
          <Skeleton class="h-3.5 w-full" />
        </div>
      </div>
      <Skeleton class="h-16 w-full rounded-lg" />
    </DemoState>
    <DemoState :label="$t('gallery.feedback.spinner')">
      <p class="text-muted-foreground flex items-center gap-2 text-sm">
        <LoaderCircle class="text-primary size-5 animate-spin" />{{ $t('common.loading') }}
      </p>
    </DemoState>
  </div>
</template>
