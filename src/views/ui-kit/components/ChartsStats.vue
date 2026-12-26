<script setup lang="ts">
import { Activity, Clock, Star, Wallet } from 'lucide-vue-next'
import { formatCurrency, formatDecimal } from '@/lib/format'

const { t } = useI18n()

const asCurrency = (value: number) => formatCurrency(Math.round(value))
const asRating = (value: number) => formatDecimal(value)
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <StatCard
      :label="t('uiKit.charts.stat.revenue')"
      :value="184250"
      :format="asCurrency"
      :delta-pct="14.2"
      :delta-label="t('dashboard.compare.month')"
      :icon="Wallet"
      :trend="[12, 14, 13, 17, 16, 19, 18, 22, 21, 25]"
    />
    <StatCard
      :label="t('uiKit.charts.stat.sessions')"
      :value="38412"
      :delta-pct="-3.1"
      :delta-label="t('dashboard.compare.week')"
      :icon="Activity"
      :trend="[30, 28, 31, 27, 26, 27, 24, 25, 22, 23]"
    />
    <StatCard
      :label="t('uiKit.charts.stat.rating')"
      :value="4.8"
      :format="asRating"
      :delta-pct="0.6"
      :delta-label="t('dashboard.compare.year')"
      :icon="Star"
    />
    <StatCard :label="t('uiKit.charts.stat.responseTime')" value="01:24" :icon="Clock" />
  </div>
</template>
