<script setup lang="ts">
import type { Tone } from '@/lib/tones'

const ALERTS: Tone[] = ['success', 'info', 'warning', 'danger']

const visible = ref<Tone[]>([...ALERTS])

function dismiss(tone: Tone) {
  visible.value = visible.value.filter((item) => item !== tone)
}
</script>

<template>
  <div class="space-y-4">
    <TransitionGroup name="alert" tag="div" class="grid gap-4 lg:grid-cols-2">
      <AlertBanner
        v-for="tone in visible"
        :key="tone"
        :tone="tone"
        :title="$t(`gallery.feedback.alert.${tone}.title`)"
        :description="$t(`gallery.feedback.alert.${tone}.desc`)"
        dismissible
        @dismiss="dismiss(tone)"
      />
    </TransitionGroup>
    <Button
      v-if="visible.length < ALERTS.length"
      variant="outline"
      size="sm"
      @click="visible = [...ALERTS]"
    >
      {{ $t('gallery.feedback.restore') }}
    </Button>

    <AlertBanner
      tone="neutral"
      :title="$t('gallery.feedback.alert.neutral.title')"
      :description="$t('gallery.feedback.alert.neutral.desc')"
    >
      <template #actions>
        <Button size="sm">{{ $t('gallery.feedback.update') }}</Button>
        <Button size="sm" variant="ghost">{{ $t('gallery.feedback.later') }}</Button>
      </template>
    </AlertBanner>
  </div>
</template>

<style scoped>
.alert-enter-active,
.alert-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.alert-enter-from,
.alert-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
