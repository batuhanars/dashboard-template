<script setup lang="ts">
import { formatNumber } from '@/lib/format'
import LiveFeed from './components/LiveFeed.vue'
import LiveNow from './components/LiveNow.vue'
import { useLiveVisitors } from './components/useLiveVisitors'
import { useAnalyticsStore } from './store'

const PAGE_LIMIT = 8

const { t } = useI18n()
const store = useAnalyticsStore()
const { visitors, events, viewsByMinute, isPaused, pages, channels, provinces } = useLiveVisitors()

const pageItems = computed(() =>
  pages.value
    .slice(0, PAGE_LIMIT)
    .map((item) => ({ ...item, name: store.findPage(item.id)?.title ?? item.id })),
)
const channelItems = computed(() =>
  channels.value.map((item) => ({ ...item, name: t(`analytics.channel.${item.id}`) })),
)
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-xl font-bold tracking-tight">{{ $t('analytics.nav.live') }}</h1>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('analytics.live.subtitle') }}</p>
    </div>
    <div class="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_26rem]">
      <div class="min-w-0 space-y-5">
        <LiveNow v-model:paused="isPaused" :count="visitors.length" :minutes="viewsByMinute" />
        <PanelCard :title="$t('analytics.live.map')" :subtitle="$t('analytics.live.mapDesc')">
          <TurkeyMap :values="provinces" :label="$t('analytics.live.map')" />
        </PanelCard>
      </div>
      <LiveFeed :events="events" />
    </div>
    <div class="grid items-start gap-5 lg:grid-cols-2">
      <RankedList
        :title="$t('analytics.live.pages')"
        :subtitle="$t('analytics.live.pagesDesc')"
        :items="pageItems"
        :format="formatNumber"
      />
      <RankedList
        :title="$t('analytics.overview.channels')"
        :subtitle="$t('analytics.live.channelsDesc')"
        :items="channelItems"
        :format="formatNumber"
      />
    </div>
  </div>
</template>
