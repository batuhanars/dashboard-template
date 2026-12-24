<script setup lang="ts">
import { RotateCcw } from 'lucide-vue-next'
import UiKitPage from './components/UiKitPage.vue'
import UiKitSection from './components/UiKitSection.vue'
import ChartsStats from './components/ChartsStats.vue'
import ChartsGallery from './components/ChartsGallery.vue'
import ChartsGoals from './components/ChartsGoals.vue'
import ChartsHeatmap from './components/ChartsHeatmap.vue'

const replayCount = ref(0)
</script>

<template>
  <UiKitPage :title="$t('nav.uiKitCharts')" :description="$t('uiKit.charts.description')">
    <template #actions>
      <Button variant="outline" size="sm" @click="replayCount++">
        <RotateCcw />
        {{ $t('uiKit.charts.replay') }}
      </Button>
    </template>

    <div :key="replayCount" class="space-y-8">
      <UiKitSection :title="$t('uiKit.charts.stats')"><ChartsStats /></UiKitSection>
      <UiKitSection :title="$t('uiKit.charts.gallery')"><ChartsGallery /></UiKitSection>
      <UiKitSection :title="$t('uiKit.charts.goals')"><ChartsGoals /></UiKitSection>
      <UiKitSection :title="$t('uiKit.charts.density')"><ChartsHeatmap /></UiKitSection>
    </div>
  </UiKitPage>
</template>
