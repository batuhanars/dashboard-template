<script setup lang="ts">
import { CircleCheckBig, Coins, UserPlus, Users } from 'lucide-vue-next'
import { formatCurrency, formatShare } from '@/lib/format'
import type { EducationOverview } from './useEducationOverview'

const props = defineProps<{ overview: EducationOverview }>()
const { kpis } = props.overview
const formatWhole = (value: number) => formatCurrency(Math.round(value))
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <StatCard
      :label="$t('education.overview.kpi.enrollments')"
      :value="kpis.enrollments.value"
      :delta-pct="kpis.enrollments.change"
      :delta-label="$t('education.overview.vs30')"
      :icon="UserPlus"
      :trend="kpis.enrollments.trend"
    />
    <StatCard
      :label="$t('education.overview.kpi.revenue')"
      :value="kpis.revenue.value"
      :format="formatWhole"
      :delta-pct="kpis.revenue.change"
      :delta-label="$t('education.overview.vs30')"
      :icon="Coins"
      :trend="kpis.revenue.trend"
    />
    <StatCard :label="$t('education.overview.kpi.active')" :value="kpis.active" :icon="Users" />
    <StatCard
      :label="$t('education.overview.kpi.completion')"
      :value="kpis.completion"
      :format="formatShare"
      :icon="CircleCheckBig"
    />
  </div>
</template>
