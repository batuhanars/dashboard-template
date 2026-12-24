<script setup lang="ts">
import UiKitPage from './components/UiKitPage.vue'
import UiKitSection from './components/UiKitSection.vue'
import FeedbackAlerts from './components/FeedbackAlerts.vue'
import FeedbackToasts from './components/FeedbackToasts.vue'
import FeedbackDialogs from './components/FeedbackDialogs.vue'
import FeedbackStates from './components/FeedbackStates.vue'
</script>

<template>
  <UiKitPage :title="$t('nav.uiKitFeedback')" :description="$t('uiKit.feedback.description')">
    <UiKitSection :title="$t('uiKit.feedback.alerts')"><FeedbackAlerts /></UiKitSection>
    <div class="grid gap-5 md:grid-cols-2">
      <FeedbackToasts />
      <FeedbackDialogs />
    </div>
    <UiKitSection :title="$t('uiKit.feedback.states')"><FeedbackStates /></UiKitSection>
  </UiKitPage>
</template>
