<script setup lang="ts">
import { Bell } from 'lucide-vue-next'
import DemoState from './DemoState.vue'

const SIDES = ['top', 'right', 'bottom', 'left'] as const
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-2">
    <DemoState :label="$t('gallery.state.sides')">
      <div class="flex flex-wrap gap-2">
        <Button
          v-for="side in SIDES"
          :key="side"
          variant="outline"
          :data-tip="$t('gallery.demo.tip')"
          :data-tip-side="side"
        >
          {{ $t(`gallery.demo.side.${side}`) }}
        </Button>
      </div>
    </DemoState>
    <DemoState :label="$t('gallery.state.iconOnly')">
      <Button
        variant="outline"
        size="icon"
        :aria-label="$t('layout.notifications.title')"
        :data-tip="$t('layout.notifications.title')"
      >
        <Bell />
      </Button>
    </DemoState>
  </div>
</template>
