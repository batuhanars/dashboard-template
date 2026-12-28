<script setup lang="ts">
import { UserPlus } from 'lucide-vue-next'
import CheckInSheet from './components/CheckInSheet.vue'
import OverviewAttention from './components/OverviewAttention.vue'
import OverviewDoctors from './components/OverviewDoctors.vue'
import OverviewKpis from './components/OverviewKpis.vue'
import OverviewTraffic from './components/OverviewTraffic.vue'
import OverviewWaiting from './components/OverviewWaiting.vue'
import { useHealthOverview } from './components/useHealthOverview'

const overview = useHealthOverview()
const checkingIn = ref(false)
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('health.overview.title') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('health.overview.subtitle') }}</p>
      </div>
      <Button @click="checkingIn = true"><UserPlus />{{ $t('health.checkIn.title') }}</Button>
    </div>
    <OverviewKpis :overview="overview" />
    <div class="grid items-start gap-5 lg:grid-cols-2">
      <OverviewWaiting :overview="overview" />
      <OverviewAttention :overview="overview" />
    </div>
    <div class="grid gap-5 xl:grid-cols-3">
      <OverviewTraffic class="xl:col-span-2" :overview="overview" />
      <OverviewDoctors :overview="overview" />
    </div>
    <CheckInSheet v-model:open="checkingIn" />
  </div>
</template>
