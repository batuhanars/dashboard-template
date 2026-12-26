<script setup lang="ts">
import { PackageCheck, ShoppingCart, Target } from 'lucide-vue-next'
import { formatNumber, formatPercent } from '@/lib/format'
import ConversionTable from './components/ConversionTable.vue'
import PageHeading from './components/PageHeading.vue'
import TrendChart from './components/TrendChart.vue'
import { useConversions } from './components/useConversions'
import { channelIcon, deviceIcon } from './sessions'

const { t } = useI18n()
const { funnel, selected, rateOf, kpis, lostPages, channels, devices } = useConversions()

const steps = computed(() =>
  funnel.value.map(({ step, count }) => ({ id: step, label: t(`analytics.step.${step}`), count })),
)
const sessionsText = (count: number) =>
  t('analytics.sessionCount', { count: formatNumber(count) }, count)
</script>

<template>
  <div class="space-y-5">
    <PageHeading
      :title="$t('analytics.nav.conversions')"
      :subtitle="$t('analytics.funnel.subtitle')"
    />
    <div class="grid gap-4 sm:grid-cols-3">
      <StatCard
        :label="$t('analytics.funnel.rate')"
        :value="kpis.rate.value"
        :format="formatPercent"
        :delta-pct="kpis.rate.change"
        :delta-label="$t('analytics.vsPrevious')"
        :icon="Target"
      />
      <StatCard
        :label="$t('analytics.funnel.purchases')"
        :value="kpis.purchases.value"
        :format="formatNumber"
        :delta-pct="kpis.purchases.change"
        :delta-label="$t('analytics.vsPrevious')"
        :icon="PackageCheck"
      />
      <StatCard
        :label="$t('analytics.funnel.abandoned')"
        :value="kpis.abandoned"
        :format="formatPercent"
        :icon="ShoppingCart"
      />
    </div>
    <FunnelChart
      v-model:selected="selected"
      :title="$t('analytics.funnel.title')"
      :subtitle="$t('analytics.funnel.desc')"
      :steps="steps"
      :format-lost="sessionsText"
      selectable
    />
    <div class="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
      <TrendChart
        class="xl:col-span-2"
        :title="$t('analytics.funnel.trend')"
        :subtitle="$t('analytics.overview.trendDesc')"
        :label="$t('analytics.funnel.rate')"
        :measure="rateOf"
        :format="formatPercent"
      />
      <RankedList
        :title="$t('analytics.funnel.lastPages')"
        :subtitle="$t('analytics.funnel.lastPagesDesc', { step: $t(`analytics.step.${selected}`) })"
        :items="lostPages"
        :format="formatNumber"
      />
    </div>
    <div class="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
      <ConversionTable
        :title="$t('analytics.funnel.byChannel')"
        :subtitle="$t('analytics.funnel.breakdownDesc')"
        :rows="channels"
        :icons="channelIcon"
        :label="(id) => $t(`analytics.channel.${id}`)"
      >
        <template #heading>{{ $t('analytics.channelLabel') }}</template>
      </ConversionTable>
      <ConversionTable
        :title="$t('analytics.funnel.byDevice')"
        :subtitle="$t('analytics.funnel.breakdownDesc')"
        :rows="devices"
        :icons="deviceIcon"
        :label="(id) => $t(`analytics.device.${id}`)"
      >
        <template #heading>{{ $t('analytics.deviceLabel') }}</template>
      </ConversionTable>
    </div>
  </div>
</template>
