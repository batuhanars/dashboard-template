<script setup lang="ts">
import UiKitPage from './components/UiKitPage.vue'
import FormsButtons from './components/FormsButtons.vue'
import FormsBadges from './components/FormsBadges.vue'
import FormsControls from './components/FormsControls.vue'
import FormsPickers from './components/FormsPickers.vue'
import FormsValidation from './components/FormsValidation.vue'
</script>

<template>
  <UiKitPage :title="$t('nav.uiKitForms')" :description="$t('uiKit.forms.description')">
    <div class="grid gap-5 xl:grid-cols-2">
      <FormsButtons />
      <FormsBadges />
      <FormsControls />
      <FormsValidation />
      <FormsPickers class="xl:col-span-2" />
    </div>
  </UiKitPage>
</template>
