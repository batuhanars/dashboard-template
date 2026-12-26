<script setup lang="ts">
import UiKitPage from './components/UiKitPage.vue'
import UiKitSection from './components/UiKitSection.vue'
import WidgetsPricing from './components/WidgetsPricing.vue'
import WidgetsProfile from './components/WidgetsProfile.vue'
import WidgetsRating from './components/WidgetsRating.vue'
import WidgetsTasks from './components/WidgetsTasks.vue'
import WidgetsTimeline from './components/WidgetsTimeline.vue'
</script>

<template>
  <UiKitPage :title="$t('nav.uiKitWidgets')" :description="$t('uiKit.widgets.description')">
    <div class="grid gap-5 md:grid-cols-2">
      <WidgetsTimeline />
      <WidgetsTasks />
      <WidgetsProfile />
      <WidgetsRating />
    </div>
    <UiKitSection :title="$t('uiKit.widgets.pricing')"><WidgetsPricing /></UiKitSection>
  </UiKitPage>
</template>
