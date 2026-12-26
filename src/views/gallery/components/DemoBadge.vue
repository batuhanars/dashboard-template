<script setup lang="ts">
import type { Tone } from '@/lib/tones'
import DemoState from './DemoState.vue'

const TONES: Tone[] = ['success', 'info', 'warning', 'danger', 'neutral']
const VARIANTS = ['default', 'secondary', 'outline', 'destructive'] as const
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-2">
    <DemoState
      v-for="dot in [true, false]"
      :key="String(dot)"
      :label="$t(`gallery.state.${dot ? 'withDot' : 'plain'}`)"
    >
      <div class="flex flex-wrap gap-2">
        <StatusBadge v-for="tone in TONES" :key="tone" :tone="tone" :dot="dot">
          {{ $t(`uiKit.tone.${tone}`) }}
        </StatusBadge>
      </div>
    </DemoState>
    <DemoState :label="$t('gallery.state.solid')">
      <div class="flex flex-wrap gap-2">
        <Badge v-for="variant in VARIANTS" :key="variant" :variant="variant">
          {{ $t(`gallery.forms.variant.${variant}`) }}
        </Badge>
      </div>
    </DemoState>
  </div>
</template>
