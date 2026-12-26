<script setup lang="ts">
import { BellRing, BookOpen, Check } from 'lucide-vue-next'
import { formatDate, formatShare } from '@/lib/format'
import { enrollmentState, enrollmentTone, progressOf } from '../enrollments'
import { useEducationStore } from '../store'
import type { StudentSummary } from '../students'
import { useEnrollmentActions } from './useEnrollmentActions'

const props = defineProps<{ student: StudentSummary }>()
const store = useEducationStore()
const { remind } = useEnrollmentActions()

const items = computed(() =>
  props.student.enrollments.flatMap((enrollment) => {
    const course = store.findCourse(enrollment.courseId)
    if (!course) return []
    return [
      {
        ...enrollment,
        course,
        state: enrollmentState(enrollment, store.today),
        progress: progressOf(enrollment, course.lessonCount),
      },
    ]
  }),
)
</script>

<template>
  <PanelCard
    :title="$t('education.student.courses')"
    :subtitle="$t('education.student.coursesDesc')"
    flush
  >
    <ul v-if="items.length" class="divide-border/60 divide-y border-t">
      <li v-for="item in items" :key="item.id" class="flex items-center gap-4 px-5 py-3 text-sm">
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <RouterLink
              :to="{ name: 'education-course', params: { id: item.course.id } }"
              class="font-medium hover:underline"
            >
              {{ item.course.title }}
            </RouterLink>
            <StatusBadge :tone="enrollmentTone[item.state]">
              {{ $t(`education.enrollment.${item.state}`) }}
            </StatusBadge>
          </div>
          <p class="text-muted-foreground mt-0.5 text-xs">
            {{ $t('education.student.enrolledOn', { date: formatDate(item.date) }) }}
          </p>
          <div class="mt-2 flex items-center gap-2">
            <ProgressBar
              :value="item.progress"
              :tone="item.completedAt ? 'success' : 'info'"
              :label="$t('education.progressOf', { name: item.course.title })"
            />
            <span class="w-10 shrink-0 text-right text-xs tabular-nums">
              {{ formatShare(item.progress) }}
            </span>
          </div>
        </div>
        <Button
          v-if="item.state === 'idle'"
          size="icon-sm"
          variant="outline"
          :disabled="!!item.remindedAt"
          :aria-label="$t(`education.overview.${item.remindedAt ? 'reminded' : 'remind'}`)"
          :data-tip="$t(`education.overview.${item.remindedAt ? 'reminded' : 'remind'}`)"
          @click="remind([item.id], student.name)"
        >
          <component :is="item.remindedAt ? Check : BellRing" />
        </Button>
      </li>
    </ul>
    <EmptyState v-else :icon="BookOpen" :title="$t('education.student.noCourses')" />
  </PanelCard>
</template>
