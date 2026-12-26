<script setup lang="ts">
import { formatNumber } from '@/lib/format'

const STEPS = [
  { id: 'application', count: 1840 },
  { id: 'screening', count: 1120 },
  { id: 'interview', count: 430 },
  { id: 'offer', count: 165 },
  { id: 'hired', count: 98 },
] as const
type StepId = (typeof STEPS)[number]['id']

const { t } = useI18n()
const selected = ref<StepId | null>('screening')
const steps = computed(() =>
  STEPS.map((step) => ({ ...step, label: t(`uiKit.process.step.${step.id}`) })),
)
const peopleText = (count: number) =>
  t('uiKit.process.people', { count: formatNumber(count) }, count)
</script>

<template>
  <FunnelChart
    v-model:selected="selected"
    :title="$t('uiKit.process.funnel')"
    :subtitle="$t('uiKit.process.funnelDesc')"
    :steps="steps"
    :format-lost="peopleText"
    selectable
  />
</template>
