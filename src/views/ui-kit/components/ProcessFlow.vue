<script setup lang="ts">
const { t } = useI18n()

const BEFORE = { search: 640, home: 410, email: 180, blog: 95 }
const AFTER = { cart: 520, leave: 430, compare: 260, support: 115 }
const EDGES = ['search', 'leave']

const toItems = (values: Record<string, number>) =>
  Object.entries(values).map(([id, value]) => ({
    id,
    value,
    label: t(`uiKit.process.place.${id}`),
    edge: EDGES.includes(id),
  }))
</script>

<template>
  <FlowCard
    :title="$t('uiKit.process.flow')"
    :subtitle="$t('uiKit.process.flowDesc')"
    :center="$t('uiKit.process.place.product')"
    :before-label="$t('uiKit.process.before')"
    :after-label="$t('uiKit.process.after')"
    :before="toItems(BEFORE)"
    :after="toItems(AFTER)"
  />
</template>
