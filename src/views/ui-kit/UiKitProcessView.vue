<script setup lang="ts">
import UiKitPage from './components/UiKitPage.vue'
import ProcessFlow from './components/ProcessFlow.vue'
import ProcessFunnel from './components/ProcessFunnel.vue'
import ProcessGantt from './components/ProcessGantt.vue'
import ProcessLoad from './components/ProcessLoad.vue'
</script>

<template>
  <UiKitPage :title="$t('nav.uiKitProcess')" :description="$t('uiKit.process.description')">
    <ProcessGantt />
    <ProcessFunnel />
    <ProcessFlow />
    <ProcessLoad />
  </UiKitPage>
</template>
