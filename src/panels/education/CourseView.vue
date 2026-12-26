<script setup lang="ts">
import {
  BookX,
  CalendarDays,
  CircleCheckBig,
  Clock,
  Coins,
  GraduationCap,
  ListVideo,
  Star,
  Tag,
  Users,
} from 'lucide-vue-next'
import { formatCurrency, formatDate, formatNumber, formatShare } from '@/lib/format'
import CourseActions from './components/CourseActions.vue'
import CourseCurriculum from './components/CourseCurriculum.vue'
import CourseRating from './components/CourseRating.vue'
import CourseStudents from './components/CourseStudents.vue'
import { useDuration } from './components/useDuration'
import { statusTone } from './courses'
import { useEducationStore } from './store'

const { t } = useI18n()
const route = useRoute()
const store = useEducationStore()
const formatDuration = useDuration()

const course = computed(() => store.findCourse(String(route.params.id)))
const details = computed(() => {
  if (!course.value) return []
  const { instructor, lessonCount, minutes, price, createdAt } = course.value
  return [
    { key: 'instructor', icon: GraduationCap, text: instructor.name },
    { key: 'lessons', icon: ListVideo, text: t('education.lessons', { count: lessonCount }) },
    { key: 'duration', icon: Clock, text: formatDuration(minutes) },
    { key: 'price', icon: Tag, text: price ? formatCurrency(price) : t('education.course.free') },
    { key: 'createdAt', icon: CalendarDays, text: formatDate(createdAt) },
  ].map((item) => ({ ...item, label: t(`education.field.${item.key}`) }))
})
const formatWhole = (value: number) => formatCurrency(Math.round(value))
const formatRating = (value: number) => formatNumber(Math.round(value * 10) / 10)
</script>

<template>
  <div v-if="course" class="space-y-5">
    <header>
      <BackLink to="education-courses">{{ $t('education.course.back') }}</BackLink>
      <div class="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div class="flex flex-wrap items-center gap-2.5">
            <h1 class="text-xl font-bold tracking-tight">{{ course.title }}</h1>
            <StatusBadge :tone="statusTone[course.status]">
              {{ $t(`education.status.${course.status}`) }}
            </StatusBadge>
          </div>
          <p class="text-muted-foreground mt-0.5 text-sm">
            {{ $t(`education.category.${course.category}`) }} ·
            {{ $t(`education.level.${course.level}`) }}
          </p>
        </div>
        <CourseActions :course="course" />
      </div>
    </header>
    <div
      v-if="course.enrollments.length"
      :key="course.id"
      class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <StatCard
        :label="$t('education.course.students')"
        :value="course.enrollments.length"
        :icon="Users"
      />
      <StatCard
        :label="$t('education.course.revenue')"
        :value="course.revenue"
        :format="formatWhole"
        :icon="Coins"
      />
      <StatCard
        :label="$t('education.course.finishers')"
        :value="course.completionRate ?? 0"
        :format="formatShare"
        :icon="CircleCheckBig"
      />
      <StatCard
        :label="$t('education.course.rating')"
        :value="course.rating ?? '—'"
        :format="formatRating"
        :icon="Star"
      />
    </div>
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div class="min-w-0 space-y-5">
        <PanelCard :title="$t('education.field.description')">
          <p class="max-w-prose text-sm whitespace-pre-line">{{ course.description || '—' }}</p>
        </PanelCard>
        <CourseCurriculum :key="course.id" :course="course" />
        <CourseStudents v-if="course.enrollments.length" :key="course.id" :course="course" />
      </div>
      <div class="space-y-5">
        <PanelCard :title="$t('education.course.details')"
          ><DetailList :items="details"
        /></PanelCard>
        <CourseRating v-if="course.enrollments.length" :course="course" />
      </div>
    </div>
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="BookX"
      :title="$t('education.course.notFound')"
      :description="$t('education.course.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'education-courses' }">{{
          $t('education.course.back')
        }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
