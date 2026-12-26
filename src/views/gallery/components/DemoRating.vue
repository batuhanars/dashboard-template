<script setup lang="ts">
import DemoState from './DemoState.vue'

const rating = ref<number | null>(null)
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-3">
    <DemoState :label="$t('gallery.state.clickable')">
      <RatingInput v-model="rating" :label="$t('gallery.demo.rate')" />
      <p class="text-muted-foreground text-xs" aria-live="polite">
        {{ rating ? $t(`gallery.demo.rated.${rating}`) : $t('gallery.demo.notRated') }}
      </p>
    </DemoState>
    <DemoState :label="$t('gallery.state.readonly')">
      <div class="flex h-7 items-center"><RatingStars :rating="4" /></div>
    </DemoState>
    <DemoState :label="$t('gallery.state.disabled')">
      <RatingInput :model-value="3" :label="$t('gallery.state.disabled')" disabled />
    </DemoState>
  </div>
</template>
