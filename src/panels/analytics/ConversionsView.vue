<script setup lang="ts">
import { PackageCheck, ShoppingCart, Target } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import ConversionTable from './components/ConversionTable.vue'
import FunnelChart from './components/FunnelChart.vue'
import PageHeading from './components/PageHeading.vue'
import TrendChart from './components/TrendChart.vue'
import { formatRate } from './components/format'
import { useConversions } from './components/useConversions'
import { channelIcon, deviceIcon } from './sessions'

const { funnel, selected, rateOf, kpis, lostPages, channels, devices } = useConversions()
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
        :format="formatRate"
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
        :format="formatRate"
        :icon="ShoppingCart"
      />
    </div>
    <FunnelChart v-model:selected="selected" :steps="funnel" />
    <div class="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
      <TrendChart
        class="xl:col-span-2"
        :title="$t('analytics.funnel.trend')"
        :subtitle="$t('analytics.overview.trendDesc')"
        :label="$t('analytics.funnel.rate')"
        :measure="rateOf"
        :format="formatRate"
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
