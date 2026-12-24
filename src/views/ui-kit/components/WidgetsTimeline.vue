<script setup lang="ts">
import { CreditCard, MessageSquare, Rocket, UserPlus } from 'lucide-vue-next'
import type { Tone } from '@/lib/tones'
import { toneClass } from '@/lib/tones'

const events: { key: string; icon: typeof Rocket; tone: Tone }[] = [
  { key: 'deploy', icon: Rocket, tone: 'success' },
  { key: 'comment', icon: MessageSquare, tone: 'info' },
  { key: 'payment', icon: CreditCard, tone: 'warning' },
  { key: 'member', icon: UserPlus, tone: 'neutral' },
]
</script>

<template>
  <PanelCard :title="$t('uiKit.widgets.timeline')">
    <ol>
      <li v-for="(event, i) in events" :key="event.key" class="relative flex gap-3 pb-5 last:pb-0">
        <span
          v-if="i < events.length - 1"
          class="bg-border absolute top-9 bottom-1 left-4 w-px -translate-x-1/2"
        />
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-full"
          :class="toneClass[event.tone]"
        >
          <component :is="event.icon" class="size-4" />
        </span>
        <div class="min-w-0">
          <p class="text-sm font-medium">{{ $t(`uiKit.widgets.event.${event.key}.title`) }}</p>
          <p class="text-muted-foreground text-xs">
            {{ $t(`uiKit.widgets.event.${event.key}.time`) }}
          </p>
        </div>
      </li>
    </ol>
  </PanelCard>
</template>
