<script setup lang="ts">
import type { Tone } from '@/lib/tones'

const TONES: Tone[] = ['success', 'info', 'warning', 'danger', 'neutral']
const VARIANTS = ['default', 'secondary', 'outline', 'destructive'] as const
</script>

<template>
  <PanelCard
    :title="$t('uiKit.forms.badges')"
    :subtitle="$t('uiKit.forms.badgesDesc')"
    content-class="space-y-4"
  >
    <div class="flex flex-wrap gap-2">
      <StatusBadge v-for="tone in TONES" :key="tone" :tone="tone">
        {{ $t(`uiKit.tone.${tone}`) }}
      </StatusBadge>
    </div>
    <div class="flex flex-wrap gap-2">
      <StatusBadge v-for="tone in TONES" :key="tone" :tone="tone" :dot="false">
        {{ $t(`uiKit.tone.${tone}`) }}
      </StatusBadge>
    </div>
    <Separator />
    <div class="flex flex-wrap gap-2">
      <Badge v-for="variant in VARIANTS" :key="variant" :variant="variant">
        {{ $t(`uiKit.forms.variant.${variant}`) }}
      </Badge>
    </div>
  </PanelCard>
</template>
