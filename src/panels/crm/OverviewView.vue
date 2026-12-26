<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import { formatCurrency, formatNumber } from '@/lib/format'
import DealSheet from './components/DealSheet.vue'
import OverviewForecast from './components/OverviewForecast.vue'
import OverviewGoal from './components/OverviewGoal.vue'
import OverviewKpis from './components/OverviewKpis.vue'
import OverviewPipeline from './components/OverviewPipeline.vue'
import OverviewSteps from './components/OverviewSteps.vue'
import { useCrmOverview } from './components/useCrmOverview'
import { useDealEditor } from './components/useDealEditor'

const { t } = useI18n()
const overview = useCrmOverview()
const { repSales, losses } = overview
const editor = useDealEditor()

const lossItems = computed(() =>
  losses.value.map((item) => ({ ...item, name: t(`crm.loss.${item.id}`) })),
)
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('crm.overview.title') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('crm.overview.subtitle') }}</p>
      </div>
      <Button @click="editor.create()"><Plus />{{ $t('crm.form.new') }}</Button>
    </div>

    <OverviewKpis :overview="overview" />
    <div class="grid gap-5 xl:grid-cols-3">
      <OverviewForecast class="xl:col-span-2" :overview="overview" />
      <OverviewGoal :overview="overview" />
    </div>
    <div class="grid items-start gap-5 xl:grid-cols-3">
      <OverviewSteps class="xl:col-span-2" :overview="overview" @edit="editor.edit" />
      <OverviewPipeline :overview="overview" />
    </div>
    <div class="grid gap-5 lg:grid-cols-2">
      <RankedList
        :title="$t('crm.overview.reps')"
        :subtitle="$t('crm.overview.last90')"
        :items="repSales"
        :format="formatCurrency"
      />
      <RankedList
        :title="$t('crm.overview.losses')"
        :subtitle="$t('crm.overview.last90')"
        :items="lossItems"
        :format="(value) => $t('crm.overview.deals', { count: formatNumber(value) })"
      />
    </div>
    <DealSheet :editor="editor" />
  </div>
</template>
