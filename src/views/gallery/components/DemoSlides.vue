<script setup lang="ts">
import { ChartNoAxesCombined, PackageCheck, UsersRound } from 'lucide-vue-next'
import { toneClass } from '@/lib/tones'

const SLIDES = [
  { id: 'reports', icon: ChartNoAxesCombined, tone: 'info' },
  { id: 'orders', icon: PackageCheck, tone: 'success' },
  { id: 'team', icon: UsersRound, tone: 'warning' },
] as const
</script>

<template>
  <SlideShow
    v-slot="{ slide }"
    class="max-w-2xl min-w-0"
    :slides="SLIDES"
    :label="$t('gallery.item.slides.title')"
  >
    <div
      class="flex h-56 flex-col items-center justify-center gap-3 px-14 text-center"
      :class="toneClass[slide.tone]"
    >
      <component :is="slide.icon" class="size-10" aria-hidden="true" />
      <p class="text-foreground font-semibold">{{ $t(`gallery.demo.slide.${slide.id}`) }}</p>
      <p class="text-muted-foreground max-w-sm text-sm">
        {{ $t(`gallery.demo.slide.${slide.id}Desc`) }}
      </p>
    </div>
  </SlideShow>
</template>
