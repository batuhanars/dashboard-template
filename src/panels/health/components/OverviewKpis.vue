<script setup lang="ts">
import { Hourglass, Stethoscope, UserPlus, UsersRound } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import type { HealthOverview } from './useHealthOverview'

const props = defineProps<{ overview: HealthOverview }>()
const { t } = useI18n()
const formatMinutes = (value: number) => t('health.minutes', { count: Math.round(value) })

const cards = computed(() => {
  const { today, wait, exam, newPatients } = props.overview.kpis.value
  return [
    { key: 'today', icon: UsersRound, format: formatNumber, versus: 'vsLastWeek', ...today },
    {
      key: 'wait',
      icon: Hourglass,
      format: formatMinutes,
      versus: 'vsUsual',
      ...wait,
    },
    {
      key: 'exam',
      icon: Stethoscope,
      format: formatMinutes,
      versus: 'vsUsual',
      ...exam,
    },
    {
      key: 'newPatients',
      icon: UserPlus,
      format: formatNumber,
      versus: 'vsPrevious',
      ...newPatients,
    },
  ]
})
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <StatCard
      v-for="card in cards"
      :key="card.key"
      :label="$t(`health.overview.kpi.${card.key}`)"
      :value="card.value ?? '—'"
      :format="card.format"
      :delta-pct="card.change"
      :delta-label="$t(`health.overview.${card.versus}`)"
      :lower-is-better="card.versus === 'vsUsual'"
      :icon="card.icon"
      :trend="card.trend"
    />
  </div>
</template>
