<script setup lang="ts">
import { Clock, Eye, MousePointerClick, Users } from 'lucide-vue-next'
import { formatNumber, formatPercent } from '@/lib/format'
import HourHeatmap from './components/HourHeatmap.vue'
import PageHeading from './components/PageHeading.vue'
import TopPages from './components/TopPages.vue'
import TrendChart from './components/TrendChart.vue'
import { formatDuration } from './components/format'
import { useAnalyticsOverview } from './components/useAnalyticsOverview'
import { deviceIcon, type Channel, type Session } from './sessions'
import { useAnalyticsStore } from './store'

const { t } = useI18n()
const { colors } = useChartTheme()
const store = useAnalyticsStore()
const { province } = storeToRefs(store)
const { kpis, channels, devices, provinces, topPages } = useAnalyticsOverview()

const visitorsOf = (sessions: Session[]) => new Set(sessions.map(({ visitorId }) => visitorId)).size

const channelItems = computed(() =>
  channels.value.map((item) => ({ ...item, name: t(`analytics.channel.${item.id}`) })),
)
/** Listeden seçilen kanal bütün sayfayı süzer. */
const selectedChannel = computed<Channel | null>({
  get: () => (store.channel === 'all' ? null : store.channel),
  set: (value) => (store.channel = value ?? 'all'),
})
const deviceSegments = computed(() => {
  const { series1, series3, series4 } = colors.value
  const deviceColor = { mobile: series1, desktop: series3, tablet: series4 }
  return devices.value.map(({ id, value }) => ({
    label: t(`analytics.device.${id}`),
    value,
    color: deviceColor[id],
    icon: deviceIcon[id],
  }))
})
const cards = computed(() => [
  { key: 'visitors', ...kpis.value.visitors, icon: Users, format: formatNumber },
  { key: 'views', ...kpis.value.views, icon: Eye, format: formatNumber },
  { key: 'duration', ...kpis.value.duration, icon: Clock, format: formatDuration },
  { key: 'engagedRate', ...kpis.value.engagedRate, icon: MousePointerClick, format: formatPercent },
])
</script>

<template>
  <div class="space-y-5">
    <PageHeading
      :title="$t('analytics.overview.title')"
      :subtitle="$t('analytics.overview.subtitle')"
    />
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        v-for="card in cards"
        :key="card.key"
        :label="$t(`analytics.kpi.${card.key}`)"
        :value="card.value"
        :format="card.format"
        :delta-pct="card.change"
        :delta-label="$t('analytics.vsPrevious')"
        :icon="card.icon"
      />
    </div>
    <TrendChart
      :title="$t('analytics.overview.trend')"
      :subtitle="$t('analytics.overview.trendDesc')"
      :label="$t('analytics.kpi.visitors')"
      :measure="visitorsOf"
    />
    <div class="grid items-start gap-5 lg:grid-cols-2">
      <RankedList
        v-model:selected="selectedChannel"
        :title="$t('analytics.overview.channels')"
        :subtitle="$t('analytics.overview.channelsDesc')"
        :items="channelItems"
        :format="formatNumber"
        selectable
      />
      <TopPages :pages="topPages" />
    </div>
    <div class="grid gap-5 xl:grid-cols-3">
      <PanelCard
        class="xl:col-span-2"
        :title="$t('analytics.overview.map')"
        :subtitle="$t('analytics.overview.mapDesc')"
      >
        <TurkeyMap
          v-model:selected="province"
          :values="provinces"
          :label="$t('analytics.overview.map')"
        />
      </PanelCard>
      <DonutCard
        :title="$t('analytics.overview.devices')"
        :subtitle="$t('analytics.overview.devicesDesc')"
        :segments="deviceSegments"
        :total-label="$t('analytics.sessions')"
      />
    </div>
    <HourHeatmap />
  </div>
</template>
