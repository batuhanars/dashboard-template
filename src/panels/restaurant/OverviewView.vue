<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import OrderSheet from './components/OrderSheet.vue'
import OverviewHours from './components/OverviewHours.vue'
import OverviewKitchen from './components/OverviewKitchen.vue'
import OverviewKpis from './components/OverviewKpis.vue'
import { useOrderEditor } from './components/useOrderEditor'
import { useRestaurantOverview } from './components/useRestaurantOverview'
import { channelIcon } from './orders'

const { t } = useI18n()
const { colors } = useChartTheme()
const overview = useRestaurantOverview()
const { channels, bestSellers } = overview
const editor = useOrderEditor()

const segments = computed(() => {
  const { series1, series2, series3 } = colors.value
  const channelColors = { dineIn: series1, takeaway: series3, delivery: series2 }
  return channels.value.map(({ channel, count }) => ({
    label: t(`restaurant.channel.${channel}`),
    value: count,
    color: channelColors[channel],
    icon: channelIcon[channel],
  }))
})
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('restaurant.overview.title') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('restaurant.overview.subtitle') }}</p>
      </div>
      <Button @click="editor.create()"><Plus />{{ $t('restaurant.order.new') }}</Button>
    </div>
    <OverviewKpis :overview="overview" />
    <div class="grid gap-5 xl:grid-cols-3">
      <OverviewHours class="xl:col-span-2" :overview="overview" />
      <DonutCard
        :title="$t('restaurant.overview.channels')"
        :subtitle="$t('restaurant.overview.channelsDesc')"
        :segments="segments"
        :total-label="$t('restaurant.overview.orders')"
      />
    </div>
    <div class="grid items-start gap-5 lg:grid-cols-2">
      <OverviewKitchen :overview="overview" />
      <RankedList
        :title="$t('restaurant.overview.bestSellers')"
        :subtitle="$t('restaurant.overview.bestSellersDesc')"
        :items="bestSellers"
        :format="formatNumber"
      />
    </div>
    <OrderSheet :editor="editor" />
  </div>
</template>
