<script setup lang="ts">
import type { ChartData } from 'chart.js'
import { formatBucket, formatCompact, formatNumber } from '@/lib/format'

const { t, locale } = useI18n()
const { colors } = useChartTheme()

const months = computed(() =>
  ['01', '02', '03', '04', '05', '06'].map((m) =>
    formatBucket(`2026-${m}-01`, 'month', locale.value),
  ),
)
const channelNames = computed(() =>
  ['organic', 'ads', 'social'].map((key) => t(`uiKit.charts.channel.${key}`)),
)
const palette = computed(() => [
  colors.value.series1,
  colors.value.series2,
  colors.value.series3,
  colors.value.series4,
])

const formatTick = (value: number) => formatCompact(value, locale.value)

const areaData = computed<ChartData>(() => ({
  labels: months.value,
  datasets: [
    {
      type: 'line',
      label: t('uiKit.charts.stat.sessions'),
      data: [4200, 5100, 4800, 6300, 7100, 8200],
      borderColor: colors.value.series1,
      backgroundColor: `${colors.value.series1}1a`,
      borderWidth: 2,
      cubicInterpolationMode: 'monotone',
      fill: true,
      pointRadius: 0,
      pointHoverRadius: 5,
    },
  ],
}))

const CHANNEL_VALUES = [
  [3200, 3600, 3400, 4100, 4600, 5200],
  [1800, 2100, 2600, 2400, 2900, 3100],
  [900, 1200, 1100, 1700, 1600, 2300],
]

const linesData = computed<ChartData>(() => ({
  labels: months.value,
  datasets: CHANNEL_VALUES.map((data, i) => ({
    type: 'line' as const,
    label: channelNames.value[i],
    data,
    borderColor: palette.value[i],
    backgroundColor: palette.value[i],
    borderWidth: 2,
    cubicInterpolationMode: 'monotone' as const,
    pointRadius: 0,
    pointHoverRadius: 5,
  })),
}))

const stackedData = computed<ChartData>(() => ({
  labels: months.value,
  datasets: CHANNEL_VALUES.map((data, i) => ({
    type: 'bar' as const,
    label: channelNames.value[i],
    data,
    backgroundColor: palette.value[i],
    borderColor: colors.value.surface,
    borderWidth: { top: 2 },
    borderRadius: i === CHANNEL_VALUES.length - 1 ? 4 : 0,
    maxBarThickness: 24,
  })),
}))

const groupedData = computed<ChartData>(() => ({
  labels: months.value,
  datasets: [
    { label: '2026', data: [42, 51, 48, 63, 71, 82], color: colors.value.series1 },
    { label: '2025', data: [36, 40, 45, 49, 58, 61], color: colors.value.muted },
  ].map(({ label, data, color }) => ({
    type: 'bar' as const,
    label,
    data,
    backgroundColor: color,
    borderRadius: 4,
    maxBarThickness: 16,
  })),
}))

const rankingData = computed<ChartData>(() => ({
  labels: ['istanbul', 'ankara', 'izmir', 'bursa', 'antalya'].map((c) => t(`uiKit.city.${c}`)),
  datasets: [
    {
      type: 'bar',
      label: t('dashboard.kpi.orders'),
      data: [1840, 1120, 940, 610, 480],
      backgroundColor: colors.value.series1,
      borderRadius: 4,
      maxBarThickness: 18,
    },
  ],
}))

const segments = computed(() =>
  ['desktop', 'mobile', 'tablet', 'other'].map((key, i) => ({
    label: t(`uiKit.charts.device.${key}`),
    value: [5420, 4310, 860, 240][i],
    color: palette.value[i],
  })),
)
</script>

<template>
  <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
    <ChartCard
      type="line"
      :title="$t('uiKit.charts.area')"
      :subtitle="$t('uiKit.charts.areaDesc')"
      :data="areaData"
      :config="{ formatValue: formatNumber, formatTick }"
    />
    <ChartCard
      type="line"
      :title="$t('uiKit.charts.multiLine')"
      :subtitle="$t('uiKit.charts.multiLineDesc')"
      :data="linesData"
      :config="{ formatValue: formatNumber, formatTick }"
    />
    <ChartCard
      type="bar"
      :title="$t('uiKit.charts.stacked')"
      :subtitle="$t('uiKit.charts.stackedDesc')"
      :data="stackedData"
      :config="{ stacked: true, formatValue: formatNumber, formatTick }"
    />
    <ChartCard
      type="bar"
      :title="$t('uiKit.charts.grouped')"
      :subtitle="$t('uiKit.charts.groupedDesc')"
      :data="groupedData"
    />
    <ChartCard
      type="bar"
      :title="$t('uiKit.charts.ranking')"
      :subtitle="$t('uiKit.charts.rankingDesc')"
      :data="rankingData"
      :config="{ horizontal: true, formatValue: formatNumber, formatTick }"
    />
    <DonutCard
      :title="$t('uiKit.charts.donut')"
      :subtitle="$t('uiKit.charts.donutDesc')"
      :segments="segments"
      :total-label="$t('dashboard.chart.total')"
    />
  </div>
</template>
