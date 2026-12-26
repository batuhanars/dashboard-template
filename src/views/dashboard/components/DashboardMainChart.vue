<script setup lang="ts">
import '@/lib/chart-register'
import { Line } from 'vue-chartjs'
import type { ChartData, ChartOptions } from 'chart.js'
import type { DashboardSummary, KpiMetric } from '@/types/api'
import { formatBucket, formatCompact, formatPercent } from '@/lib/format'
import { kpiFormatters } from './kpiFormatters'

const props = defineProps<{ summary: DashboardSummary; viewKey: string }>()

const { t, locale } = useI18n()
const { theme, colors, cartesianOptions } = useChartTheme()

const activeKey = ref<KpiMetric['key']>('revenue')

const chartKey = computed(() => `${props.viewKey}-${activeKey.value}-${theme.value}`)

const chartData = computed<ChartData<'line'>>(() => {
  const series = props.summary.series.find((s) => s.key === activeKey.value)
  const current = series?.current ?? []
  // Dönemin ilk diliminde çizgi oluşmaz; veri görünsün diye tek nokta çizilir
  const hasSinglePoint = current.filter((v) => v !== null).length === 1
  const { series1, muted, surface } = colors.value
  const { buckets, granularity } = props.summary
  const spansYears = buckets[0]?.slice(0, 4) !== buckets.at(-1)?.slice(0, 4)

  return {
    labels: buckets.map((bucket) => formatBucket(bucket, granularity, locale.value, spansYears)),
    datasets: [
      {
        label: t('dashboard.chart.currentPeriod'),
        // Kopya: Chart.js dizilere dinleyici ekler, sorgu verisi ise salt okunurdur
        data: [...current],
        borderColor: series1,
        backgroundColor: `${series1}1a`,
        pointBackgroundColor: series1,
        pointBorderColor: surface,
        pointBorderWidth: 2,
        borderWidth: 2,
        cubicInterpolationMode: 'monotone',
        fill: true,
        pointRadius: hasSinglePoint ? 5 : 0,
        pointHoverRadius: 5,
      },
      {
        label: t('dashboard.chart.previousPeriod'),
        data: [...(series?.previous ?? [])],
        borderColor: muted,
        backgroundColor: muted,
        pointBorderColor: surface,
        pointBorderWidth: 2,
        borderWidth: 1.5,
        cubicInterpolationMode: 'monotone',
        pointRadius: 0,
        pointHoverRadius: 5,
      },
    ],
  }
})

const chartOptions = computed(
  () =>
    cartesianOptions({
      legend: true,
      formatValue: kpiFormatters[activeKey.value],
      formatTick: (value) =>
        activeKey.value === 'conversion'
          ? formatPercent(value)
          : formatCompact(value, locale.value),
    }) as ChartOptions<'line'>,
)
</script>

<template>
  <PanelCard
    :title="$t('dashboard.chart.performance')"
    :subtitle="$t('dashboard.chart.performanceDesc')"
  >
    <template #actions>
      <div
        class="bg-muted relative flex max-w-full [scrollbar-width:none] items-center gap-0.5 overflow-x-auto rounded-lg p-1"
      >
        <ActiveIndicator />
        <button
          v-for="metric in summary.metrics"
          :key="metric.key"
          class="relative shrink-0 rounded-md px-3 py-1 text-xs font-medium transition-colors"
          :class="
            activeKey === metric.key
              ? 'text-foreground'
              : 'text-muted-foreground hover:text-foreground'
          "
          :aria-pressed="activeKey === metric.key"
          @click="activeKey = metric.key"
        >
          {{ $t(`dashboard.kpi.${metric.key}`) }}
        </button>
      </div>
    </template>

    <div class="chart-frame h-72">
      <Line
        :key="chartKey"
        :aria-label="$t('dashboard.chart.performance')"
        :data="chartData"
        :options="chartOptions"
      />
    </div>
  </PanelCard>
</template>
