<script setup lang="ts">
import DashboardDateFilter from './components/DashboardDateFilter.vue'
import DashboardKpiCards from './components/DashboardKpiCards.vue'
import DashboardMainChart from './components/DashboardMainChart.vue'
import DashboardRecentTransactions from './components/DashboardRecentTransactions.vue'
import DashboardSkeleton from './components/DashboardSkeleton.vue'
import DashboardTxDistribution from './components/DashboardTxDistribution.vue'
import DashboardWeeklyRevenue from './components/DashboardWeeklyRevenue.vue'

const { range, customRange, data, isPending, isPlaceholderData, refetch, viewKey, viewRange } =
  useDashboardSummary()
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-foreground text-xl font-bold tracking-tight">{{ $t('nav.dashboard') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('dashboard.subtitle') }}</p>
      </div>
      <DashboardDateFilter
        v-model="range"
        :custom-range="customRange"
        @update:custom-range="customRange = $event"
      />
    </div>

    <DashboardSkeleton v-if="isPending" />

    <div
      v-else-if="data"
      class="space-y-5 transition-opacity duration-200"
      :class="isPlaceholderData && 'opacity-50'"
      :aria-busy="isPlaceholderData"
    >
      <DashboardKpiCards :summary="data" :range="viewRange" :view-key="viewKey" />

      <div class="grid gap-5 xl:grid-cols-3">
        <div class="min-w-0 space-y-5 xl:col-span-2">
          <DashboardMainChart :summary="data" :view-key="viewKey" />
          <div class="grid gap-5 md:grid-cols-2">
            <DashboardWeeklyRevenue :key="`weekly-${viewKey}`" :weeks="data.weeklyRevenue" />
            <DashboardTxDistribution :key="`tx-${viewKey}`" :counts="data.transactionCounts" />
          </div>
        </div>
        <DashboardRecentTransactions :transactions="data.recentTransactions" />
      </div>
    </div>

    <AlertBanner v-else tone="danger" :title="$t('common.error')">
      <template #actions>
        <Button size="sm" variant="outline" @click="refetch()">{{ $t('common.retry') }}</Button>
      </template>
    </AlertBanner>
  </div>
</template>
