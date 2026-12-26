<script setup lang="ts">
import { MessageSquare } from 'lucide-vue-next'
import { countBy } from '@/lib/count'
import type { CourseSummary } from '../courses'
import { useEducationStore } from '../store'
import ReviewList from './ReviewList.vue'

const REVIEW_COUNT = 3

const props = defineProps<{ course: CourseSummary }>()
const store = useEducationStore()

const reviews = computed(() =>
  props.course.enrollments
    .flatMap(({ id, studentId, review }) =>
      review ? [{ ...review, id, student: store.studentById.get(studentId) }] : [],
    )
    .sort((a, b) => b.date.localeCompare(a.date)),
)
const counts = computed(() =>
  Object.fromEntries(
    countBy(reviews.value, ({ rating }) => rating).map(({ id, value }) => [id, value]),
  ),
)
</script>

<template>
  <PanelCard :title="$t('education.course.reviews')" flush>
    <template v-if="course.rating">
      <RatingSummary class="px-5 pb-4" :counts="counts" />
      <ReviewList :items="reviews.slice(0, REVIEW_COUNT)" />
    </template>
    <EmptyState v-else :icon="MessageSquare" :title="$t('education.course.noReviews')" />
  </PanelCard>
</template>
