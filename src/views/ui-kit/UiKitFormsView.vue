<script setup lang="ts">
import UiKitPage from './components/UiKitPage.vue'
import FormsProduct from './components/FormsProduct.vue'
import FormsSecurity from './components/FormsSecurity.vue'
import FormsValidation from './components/FormsValidation.vue'
</script>

<template>
  <UiKitPage :title="$t('nav.uiKitForms')" :description="$t('uiKit.forms.description')">
    <div class="grid grid-cols-1 items-start gap-5 xl:grid-cols-[3fr_2fr]">
      <FormsProduct />
      <div class="space-y-5">
        <FormsSecurity />
        <FormsValidation />
      </div>
    </div>
  </UiKitPage>
</template>
