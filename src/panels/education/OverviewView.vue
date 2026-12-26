<script setup lang="ts">
import { MessageSquare, Plus } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import OverviewIdle from './components/OverviewIdle.vue'
import OverviewKpis from './components/OverviewKpis.vue'
import OverviewTrend from './components/OverviewTrend.vue'
import ReviewList from './components/ReviewList.vue'
import { useEducationOverview } from './components/useEducationOverview'
import { categoryStyle } from './courses'

const { t } = useI18n()
const { colors } = useChartTheme()
const overview = useEducationOverview()
const { categories, popular, reviews } = overview

const segments = computed(() => {
  const { series1, series2, series3, series4, series5 } = colors.value
  // Kurs kartlarındaki kategori renkleriyle aynı
  const categoryColors = {
    software: series1,
    design: series5,
    marketing: series2,
    business: series3,
    language: series4,
  }
  return categories.value.map(({ category, count }) => ({
    label: t(`education.category.${category}`),
    value: count,
    color: categoryColors[category],
    icon: categoryStyle[category].icon,
  }))
})
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('education.overview.title') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('education.overview.subtitle') }}</p>
      </div>
      <Button as-child>
        <RouterLink :to="{ name: 'education-course-new' }">
          <Plus />{{ $t('education.course.new') }}
        </RouterLink>
      </Button>
    </div>
    <OverviewKpis :overview="overview" />
    <div class="grid gap-5 xl:grid-cols-3">
      <OverviewTrend class="xl:col-span-2" :overview="overview" />
      <RankedList
        :title="$t('education.overview.popular')"
        :subtitle="$t('education.overview.popularDesc')"
        :items="popular"
        :format="formatNumber"
      />
    </div>
    <div class="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
      <OverviewIdle :overview="overview" />
      <PanelCard
        :title="$t('education.overview.reviews')"
        :subtitle="$t('education.overview.reviewsDesc')"
        flush
      >
        <ReviewList v-if="reviews.length" :items="reviews" />
        <EmptyState v-else :icon="MessageSquare" :title="$t('education.course.noReviews')" />
      </PanelCard>
      <DonutCard
        class="lg:col-span-2 xl:col-span-1"
        :title="$t('education.overview.categories')"
        :subtitle="$t('education.overview.categoriesDesc')"
        :segments="segments"
        :total-label="$t('education.overview.enrolled')"
      />
    </div>
  </div>
</template>
