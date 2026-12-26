<script setup lang="ts">
import { Clock, ListVideo, Star, Users } from 'lucide-vue-next'
import { formatCurrency, formatNumber, formatShare } from '@/lib/format'
import { categoryStyle, statusTone, type CourseSummary } from '../courses'
import { useDuration } from './useDuration'

const props = defineProps<{ course: CourseSummary }>()
const formatDuration = useDuration()
const style = computed(() => categoryStyle[props.course.category])
</script>

<template>
  <article
    class="group bg-card has-[a:focus-visible]:ring-ring/50 relative flex flex-col overflow-hidden rounded-xl border shadow-xs transition-shadow hover:shadow-md has-[a:focus-visible]:ring-3"
  >
    <div class="flex h-24 items-start justify-between p-4" :class="style.class">
      <component :is="style.icon" class="size-8" stroke-width="1.5" aria-hidden="true" />
      <StatusBadge
        v-if="course.status !== 'published'"
        class="bg-card"
        :tone="statusTone[course.status]"
      >
        {{ $t(`education.status.${course.status}`) }}
      </StatusBadge>
    </div>
    <div class="flex flex-1 flex-col p-4">
      <p class="text-muted-foreground text-xs">
        {{ $t(`education.category.${course.category}`) }} ·
        {{ $t(`education.level.${course.level}`) }}
      </p>
      <h3 class="mt-1 font-semibold text-balance">
        <!-- Bağlantı bütün kartı kaplar -->
        <RouterLink
          :to="{ name: 'education-course', params: { id: course.id } }"
          class="outline-none group-hover:underline after:absolute after:inset-0"
        >
          {{ course.title }}
        </RouterLink>
      </h3>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ course.instructor.name }}</p>
      <ul class="text-muted-foreground mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs tabular-nums">
        <li class="flex items-center gap-1.5">
          <ListVideo class="size-3.5" aria-hidden="true" />
          {{ $t('education.lessons', { count: course.lessonCount }) }}
        </li>
        <li class="flex items-center gap-1.5">
          <Clock class="size-3.5" aria-hidden="true" />{{ formatDuration(course.minutes) }}
        </li>
        <li v-if="course.enrollments.length" class="flex items-center gap-1.5">
          <Users class="size-3.5" aria-hidden="true" />
          {{ $t('education.studentCount', { count: formatNumber(course.enrollments.length) }) }}
        </li>
      </ul>
      <div v-if="course.completionRate !== null" class="mt-4">
        <div class="mb-1.5 flex justify-between text-xs">
          <span class="text-muted-foreground">{{ $t('education.course.finishers') }}</span>
          <span class="font-medium tabular-nums">{{ formatShare(course.completionRate) }}</span>
        </div>
        <ProgressBar :value="course.completionRate" :label="$t('education.course.finishers')" />
      </div>
      <div class="mt-auto flex items-center justify-between pt-4 text-sm">
        <span class="font-semibold tabular-nums">
          {{ course.price ? formatCurrency(course.price) : $t('education.course.free') }}
        </span>
        <span v-if="course.rating" class="flex items-center gap-1 tabular-nums">
          <Star class="fill-chart-4 text-chart-4 size-3.5" aria-hidden="true" />
          <span class="font-medium">{{ formatNumber(Math.round(course.rating * 10) / 10) }}</span>
          <span class="text-muted-foreground text-xs">({{ course.ratingCount }})</span>
        </span>
      </div>
    </div>
  </article>
</template>
