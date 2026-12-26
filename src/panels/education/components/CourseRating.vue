<script setup lang="ts">
import { MessageSquare } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import type { CourseSummary } from '../courses'
import { useEducationStore } from '../store'
import RatingStars from './RatingStars.vue'
import ReviewList from './ReviewList.vue'

const REVIEW_COUNT = 3
const RATINGS = [5, 4, 3, 2, 1]

const props = defineProps<{ course: CourseSummary }>()
const store = useEducationStore()

const reviews = computed(() =>
  props.course.enrollments
    .flatMap(({ id, studentId, review }) =>
      review ? [{ ...review, id, student: store.studentById.get(studentId) }] : [],
    )
    .sort((a, b) => b.date.localeCompare(a.date)),
)
const distribution = computed(() =>
  RATINGS.map((rating) => ({
    rating,
    count: reviews.value.filter((review) => review.rating === rating).length,
  })),
)
</script>

<template>
  <PanelCard :title="$t('education.course.reviews')" flush>
    <template v-if="course.rating">
      <div class="flex items-center gap-5 px-5 pb-4">
        <div class="shrink-0 text-center">
          <p class="text-3xl font-bold tracking-tight tabular-nums">
            {{ formatNumber(Math.round(course.rating * 10) / 10) }}
          </p>
          <RatingStars :rating="course.rating" />
          <p class="text-muted-foreground mt-1 text-xs">
            {{ $t('education.course.reviewCount', { count: course.ratingCount }) }}
          </p>
        </div>
        <ul class="min-w-0 flex-1 space-y-1.5">
          <li
            v-for="item in distribution"
            :key="item.rating"
            class="flex items-center gap-2 text-xs tabular-nums"
          >
            <span class="w-2">{{ item.rating }}</span>
            <ProgressBar
              tone="warning"
              :value="(item.count / course.ratingCount) * 100"
              :label="$t('education.course.starCount', { rating: item.rating })"
            />
            <span class="text-muted-foreground w-5 text-right">{{ item.count }}</span>
          </li>
        </ul>
      </div>
      <ReviewList :items="reviews.slice(0, REVIEW_COUNT)" />
    </template>
    <EmptyState v-else :icon="MessageSquare" :title="$t('education.course.noReviews')" />
  </PanelCard>
</template>
