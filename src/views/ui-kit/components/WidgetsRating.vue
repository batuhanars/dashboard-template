<script setup lang="ts">
const COUNTS = { 5: 214, 4: 86, 3: 31, 2: 9, 1: 6 }
</script>

<template>
  <PanelCard :title="$t('uiKit.widgets.rating')" :subtitle="$t('uiKit.widgets.ratingDesc')">
    <RatingSummary :counts="COUNTS" />
  </PanelCard>
</template>
