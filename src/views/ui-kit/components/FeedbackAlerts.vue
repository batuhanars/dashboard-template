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
        :title="$t(`uiKit.feedback.alert.${tone}.title`)"
        :description="$t(`uiKit.feedback.alert.${tone}.desc`)"
        dismissible
        @dismiss="dismiss(tone)"
      />
    </TransitionGroup>
    <Button v-if="visible.length < ALERTS.length" variant="outline" size="sm" @click="visible = [...ALERTS]">
      {{ $t('uiKit.feedback.restore') }}
    </Button>

    <AlertBanner
      tone="neutral"
      :title="$t('uiKit.feedback.alert.neutral.title')"
      :description="$t('uiKit.feedback.alert.neutral.desc')"
    >
      <template #actions>
        <Button size="sm">{{ $t('uiKit.feedback.update') }}</Button>
        <Button size="sm" variant="ghost">{{ $t('uiKit.feedback.later') }}</Button>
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
