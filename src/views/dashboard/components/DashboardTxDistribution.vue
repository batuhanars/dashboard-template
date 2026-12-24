<script setup lang="ts">
import { CircleCheck, Clock, CircleX } from 'lucide-vue-next'
import type { DashboardSummary } from '@/types/api'

const props = defineProps<{ counts: DashboardSummary['transactionCounts'] }>()

const { t } = useI18n()
const { colors } = useChartTheme()

const segments = computed(() => [
  {
    label: t('dashboard.txStatus.completed'),
    value: props.counts.completed,
    color: colors.value.success,
    icon: CircleCheck,
  },
  {
    label: t('dashboard.txStatus.pending'),
    value: props.counts.pending,
    color: colors.value.warning,
    icon: Clock,
  },
  {
    label: t('dashboard.txStatus.failed'),
    value: props.counts.failed,
    color: colors.value.danger,
    icon: CircleX,
  },
])
</script>

<template>
  <DonutCard
    :title="$t('dashboard.chart.txDistribution')"
    :subtitle="$t('dashboard.chart.txDistributionDesc')"
    :segments="segments"
    :total-label="$t('dashboard.chart.total')"
  />
</template>
