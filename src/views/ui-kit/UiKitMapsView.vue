<script setup lang="ts">
import MapsDetail from './components/MapsDetail.vue'
import MapsProvinces from './components/MapsProvinces.vue'
import MapsRegions from './components/MapsRegions.vue'
import MapsTopProvinces from './components/MapsTopProvinces.vue'
import UiKitPage from './components/UiKitPage.vue'
import { useProvinceMap } from './components/useProvinceMap'

const {
  metric,
  selected,
  region,
  values,
  format,
  top,
  regions,
  highlighted,
  detail,
  toggleRegion,
} = useProvinceMap()
</script>

<template>
  <UiKitPage :title="$t('nav.uiKitMaps')" :description="$t('uiKit.maps.description')">
    <div class="grid gap-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <MapsProvinces
        v-model:metric="metric"
        v-model:selected="selected"
        :values="values"
        :format="format"
        :highlighted="highlighted"
      />
      <MapsDetail v-model:selected="selected" :detail="detail" />
    </div>
    <div class="grid items-start gap-5 lg:grid-cols-2">
      <MapsTopProvinces v-model:selected="selected" :provinces="top" :format="format" />
      <MapsRegions :regions="regions" :active="region" :format="format" @toggle="toggleRegion" />
    </div>
  </UiKitPage>
</template>
