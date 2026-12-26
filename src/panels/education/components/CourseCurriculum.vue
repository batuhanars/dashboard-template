<script setup lang="ts">
import { ChevronDown } from 'lucide-vue-next'
import { formatShare } from '@/lib/format'
import { lessonIcon, minutesOf, type CourseSummary } from '../courses'
import { useDuration } from './useDuration'

const props = defineProps<{ course: CourseSummary }>()
const formatDuration = useDuration()

/** Dersler sırayla ilerlediği için her dersi geçenlerin payı, nerede bırakıldığını gösterir. */
const sections = computed(() => {
  const { enrollments } = props.course
  let position = 0
  return props.course.sections.map((section) => ({
    ...section,
    minutes: minutesOf(section.lessons),
    lessons: section.lessons.map((lesson) => {
      position += 1
      const order = position
      const passed = enrollments.filter(
        ({ completedAt, lessonsDone }) => completedAt || lessonsDone >= order,
      ).length
      return {
        ...lesson,
        order,
        passed: enrollments.length ? (passed / enrollments.length) * 100 : null,
      }
    }),
  }))
})

const openIds = ref<string[]>(props.course.sections.slice(0, 1).map(({ id }) => id))
const isOpen = (id: string) => openIds.value.includes(id)
function toggle(id: string) {
  openIds.value = isOpen(id) ? openIds.value.filter((item) => item !== id) : [...openIds.value, id]
}
</script>

<template>
  <PanelCard
    :title="$t('education.course.curriculum')"
    :subtitle="course.enrollments.length ? $t('education.course.curriculumDesc') : undefined"
    flush
  >
    <div v-for="section in sections" :key="section.id" class="border-t">
      <button
        type="button"
        class="hover:bg-muted/50 focus-visible:ring-ring/50 flex w-full items-center gap-3 px-5 py-3 text-left text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
        :aria-expanded="isOpen(section.id)"
        @click="toggle(section.id)"
      >
        <ChevronDown
          class="text-muted-foreground size-4 shrink-0 transition-transform duration-200 ease-out motion-reduce:transition-none"
          :class="isOpen(section.id) ? '' : '-rotate-90'"
        />
        <span class="min-w-0 flex-1 truncate font-semibold">{{ section.title }}</span>
        <span class="text-muted-foreground shrink-0 text-xs tabular-nums">
          {{ $t('education.lessons', { count: section.lessons.length }) }} ·
          {{ formatDuration(section.minutes) }}
        </span>
      </button>
      <Collapse :open="isOpen(section.id)">
        <ul class="pb-2">
          <li
            v-for="lesson in section.lessons"
            :key="lesson.id"
            class="flex items-center gap-3 px-5 py-2 text-sm"
          >
            <component
              :is="lessonIcon[lesson.type]"
              class="text-muted-foreground size-4 shrink-0"
              :aria-label="$t(`education.lessonType.${lesson.type}`)"
            />
            <span class="min-w-0 flex-1 truncate">{{ lesson.order }}. {{ lesson.title }}</span>
            <span
              v-if="lesson.passed !== null"
              class="flex shrink-0 items-center gap-2 sm:w-32"
              :data-tip="$t('education.course.passed', { share: formatShare(lesson.passed) })"
            >
              <ProgressBar
                class="hidden sm:block"
                :value="lesson.passed"
                :label="$t('education.course.passedNamed', { lesson: lesson.title })"
              />
              <span class="w-9 shrink-0 text-right text-xs tabular-nums">
                {{ formatShare(lesson.passed) }}
              </span>
            </span>
            <span class="text-muted-foreground w-12 shrink-0 text-right text-xs tabular-nums">
              {{ formatDuration(lesson.minutes) }}
            </span>
          </li>
        </ul>
      </Collapse>
    </div>
  </PanelCard>
</template>
