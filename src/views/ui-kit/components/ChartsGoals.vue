<script setup lang="ts">
import { formatShare } from '@/lib/format'
import type { Tone } from '@/lib/tones'

const usage: { key: string; value: number; tone: Tone }[] = [
  { key: 'cpu', value: 42, tone: 'info' },
  { key: 'memory', value: 76, tone: 'warning' },
  { key: 'disk', value: 93, tone: 'danger' },
]

const funnel = [
  { key: 'visit', value: 12400 },
  { key: 'cart', value: 5210 },
  { key: 'checkout', value: 2980 },
  { key: 'paid', value: 2140 },
]

const roundedShare = (value: number) => formatShare(Math.round(value))

function funnelShare(value: number): number {
  return Math.round((value / funnel[0].value) * 100)
}
</script>

<template>
  <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
    <PanelCard
      :title="$t('uiKit.charts.gauge')"
      :subtitle="$t('uiKit.charts.gaugeDesc')"
      content-class="flex flex-wrap items-center justify-around gap-4"
    >
      <RadialGauge :value="72" :label="$t('uiKit.charts.goal.sales')" />
      <RadialGauge :value="48" :label="$t('uiKit.charts.goal.signup')" />
    </PanelCard>

    <PanelCard
      :title="$t('uiKit.charts.usage')"
      :subtitle="$t('uiKit.charts.usageDesc')"
      content-class="space-y-5"
    >
      <div v-for="item in usage" :key="item.key">
        <div class="mb-1.5 flex justify-between text-sm">
          <span class="text-muted-foreground">{{ $t(`uiKit.charts.resource.${item.key}`) }}</span>
          <span class="font-semibold tabular-nums"
            ><AnimatedNumber :value="item.value" :format="roundedShare"
          /></span>
        </div>
        <ProgressBar
          :value="item.value"
          :tone="item.tone"
          :label="$t(`uiKit.charts.resource.${item.key}`)"
        />
      </div>
    </PanelCard>

    <PanelCard
      :title="$t('uiKit.charts.funnel')"
      :subtitle="$t('uiKit.charts.funnelDesc')"
      content-class="space-y-4"
    >
      <div v-for="step in funnel" :key="step.key">
        <div class="mb-1.5 flex justify-between text-sm">
          <span class="text-muted-foreground">{{ $t(`uiKit.charts.step.${step.key}`) }}</span>
          <span class="tabular-nums">
            <span class="font-semibold"><AnimatedNumber :value="step.value" /></span>
            <span class="text-muted-foreground ml-1.5 text-xs">{{
              formatShare(funnelShare(step.value))
            }}</span>
          </span>
        </div>
        <ProgressBar
          :value="funnelShare(step.value)"
          :label="$t(`uiKit.charts.step.${step.key}`)"
        />
      </div>
    </PanelCard>
  </div>
</template>
