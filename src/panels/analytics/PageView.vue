<script setup lang="ts">
import { Clock, Eye, LogOut, SearchX, Users } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import { changePct } from '@/lib/period'
import AnalyticsFilters from './components/AnalyticsFilters.vue'
import PageFlow from './components/PageFlow.vue'
import TrendChart from './components/TrendChart.vue'
import { formatDuration, formatRate } from './components/format'
import type { Session } from './sessions'
import { countBy, pageRows } from './stats'
import { useAnalyticsStore } from './store'

const { t } = useI18n()
const route = useRoute()
const store = useAnalyticsStore()

const page = computed(() => store.findPage(String(route.params.id)))
const statsIn = (sessions: readonly Session[]) => page.value && pageRows(sessions, [page.value])[0]
const cards = computed(() => {
  const now = statsIn(store.current)
  const before = store.previous ? statsIn(store.previous) : undefined
  if (!now) return []
  const change = (key: 'views' | 'sessions' | 'time') => before && changePct(now[key], before[key])
  return [
    { key: 'views', value: now.views, change: change('views'), icon: Eye, format: formatNumber },
    {
      key: 'readers',
      value: now.sessions,
      change: change('sessions'),
      icon: Users,
      format: formatNumber,
    },
    { key: 'time', value: now.time, change: change('time'), icon: Clock, format: formatDuration },
    // Çıkışın artması iyi haber sayılmadığı için yönü gösterilmez
    { key: 'exitRate', value: now.exitRate, change: undefined, icon: LogOut, format: formatRate },
  ]
})

const viewsOf = (sessions: Session[]) =>
  sessions.reduce(
    (total, { pages }) => total + pages.filter((id) => id === page.value?.id).length,
    0,
  )
const readers = computed(() =>
  store.current.filter(({ pages }) => page.value && pages.includes(page.value.id)),
)
const lists = computed(() => [
  {
    key: 'channels',
    items: countBy(readers.value, ({ channel }) => channel).map((item) => ({
      ...item,
      name: t(`analytics.channel.${item.id}`),
    })),
  },
  {
    key: 'devices',
    items: countBy(readers.value, ({ device }) => device).map((item) => ({
      ...item,
      name: t(`analytics.device.${item.id}`),
    })),
  },
])
</script>

<template>
  <div v-if="page" class="space-y-5">
    <div>
      <BackLink to="analytics-pages">{{ $t('analytics.nav.pages') }}</BackLink>
      <div class="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-xl font-bold tracking-tight">{{ page.title }}</h1>
          <p class="text-muted-foreground mt-0.5 text-sm">{{ page.path }}</p>
        </div>
        <AnalyticsFilters />
      </div>
    </div>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        v-for="card in cards"
        :key="card.key"
        :label="$t(`analytics.page.kpi.${card.key}`)"
        :value="card.value"
        :format="card.format"
        :delta-pct="card.change"
        :delta-label="$t('analytics.vsPrevious')"
        :icon="card.icon"
      />
    </div>
    <TrendChart
      :title="$t('analytics.page.trend')"
      :subtitle="$t('analytics.overview.trendDesc')"
      :label="$t('analytics.pages.views')"
      :measure="viewsOf"
      height="h-60"
    />
    <PageFlow :page="page" />
    <div class="grid items-start gap-5 lg:grid-cols-2">
      <RankedList
        v-for="list in lists"
        :key="list.key"
        :title="$t(`analytics.page.${list.key}`)"
        :subtitle="$t('analytics.page.readersDesc')"
        :items="list.items"
        :format="formatNumber"
      />
    </div>
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="SearchX"
      :title="$t('analytics.page.notFound')"
      :description="$t('analytics.page.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'analytics-pages' }">{{ $t('analytics.nav.pages') }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
