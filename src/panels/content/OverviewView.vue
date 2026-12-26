<script setup lang="ts">
import dayjs from 'dayjs'
import {
  BookOpen,
  CalendarClock,
  CircleCheck,
  FileText,
  ImageOff,
  Plus,
  Send,
} from 'lucide-vue-next'
import { formatDayMonth, formatNumber } from '@/lib/format'
import PageHeading from './components/PageHeading.vue'
import PostQueue from './components/PostQueue.vue'
import ReadsChart from './components/ReadsChart.vue'
import { useContentOverview } from './components/useContentOverview'
import { usePostActions } from './components/usePostActions'
import { useContentStore } from './store'

const { t, locale } = useI18n()
const { colors } = useChartTheme()
const store = useContentStore()
const { setState } = usePostActions()
const overview = useContentOverview()
const { kpis, byCategory, upcoming, waiting, topPosts } = overview

const segments = computed(() => {
  const { series1, series2, series3, series4 } = colors.value
  const color = { guide: series1, decor: series2, news: series3, campaign: series4 }
  return byCategory.value.map(({ category, value }) => ({
    label: t(`content.category.${category}`),
    value,
    color: color[category],
  }))
})
const weekday = (date: string | null) => dayjs(date).locale(locale.value).format('ddd')
</script>

<template>
  <div class="space-y-5">
    <PageHeading :title="$t('content.title')" :subtitle="$t('content.overview.subtitle')">
      <Button as-child>
        <RouterLink :to="{ name: 'content-post-new' }">
          <Plus />{{ $t('content.posts.new') }}
        </RouterLink>
      </Button>
    </PageHeading>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        :label="$t('content.overview.kpi.reads')"
        :value="kpis.reads.value"
        :format="formatNumber"
        :delta-pct="kpis.reads.change"
        :delta-label="$t('content.overview.vsPrevious')"
        :icon="BookOpen"
      />
      <StatCard
        :label="$t('content.overview.kpi.fresh')"
        :value="kpis.fresh.value"
        :delta-pct="kpis.fresh.change"
        :delta-label="$t('content.overview.vsPrevious')"
        :icon="Send"
      />
      <StatCard :label="$t('content.overview.kpi.drafts')" :value="kpis.drafts" :icon="FileText" />
      <StatCard :label="$t('content.overview.kpi.noAlt')" :value="kpis.noAlt" :icon="ImageOff" />
    </div>
    <div class="grid gap-5 xl:grid-cols-3">
      <ReadsChart class="xl:col-span-2" :overview="overview" />
      <DonutCard
        :title="$t('content.overview.categories')"
        :subtitle="$t('content.overview.categoriesDesc')"
        :segments="segments"
        :total-label="$t('content.overview.totalReads')"
      />
    </div>
    <div class="grid items-start gap-5 lg:grid-cols-2 xl:grid-cols-3">
      <PostQueue
        :title="$t('content.overview.upcoming')"
        :subtitle="$t('content.overview.upcomingDesc')"
        :posts="upcoming"
        status="scheduled"
        :empty-icon="CalendarClock"
        :empty-text="$t('content.overview.noUpcoming')"
      >
        <template #lead="{ post }">
          <span class="bg-info/10 text-info w-14 shrink-0 rounded-lg py-1.5 text-center">
            <span class="block text-xs">{{ weekday(post.publishAt) }}</span>
            <span class="block text-sm font-semibold">{{ formatDayMonth(post.publishAt!) }}</span>
          </span>
        </template>
      </PostQueue>
      <PostQueue
        :title="$t('content.overview.waiting')"
        :subtitle="$t('content.overview.waitingDesc')"
        :posts="waiting"
        status="review"
        :empty-icon="CircleCheck"
        :empty-text="$t('content.overview.noWaiting')"
      >
        <template #note="{ post }">{{ store.authorName(post.authorId) }}</template>
        <template #action="{ post }">
          <Button size="sm" variant="outline" @click="setState([post.id], 'published')">
            {{ $t('editor.publish.publish') }}
          </Button>
        </template>
      </PostQueue>
      <RankedList
        :title="$t('content.overview.top')"
        :subtitle="$t('content.overview.topDesc')"
        :items="topPosts"
        :format="formatNumber"
      />
    </div>
  </div>
</template>
