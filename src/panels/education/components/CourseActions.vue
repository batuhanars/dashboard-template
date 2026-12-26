<script setup lang="ts">
import { Archive, EyeOff, Pencil, Rocket, Trash2 } from 'lucide-vue-next'
import type { CourseSummary } from '../courses'
import { useCourseActions } from './useCourseActions'

const props = defineProps<{ course: CourseSummary }>()
const { t } = useI18n()
const { setStatus, remove } = useCourseActions()

/** Öğrencisi olan kurs silinmez ya da taslağa dönmez, arşive kaldırılır. */
const icons = computed(() => {
  const { course } = props
  const isEmpty = !course.enrollments.length
  return [
    ...(isEmpty ? [{ key: 'remove', icon: Trash2, run: () => remove(course) }] : []),
    ...(isEmpty && course.status === 'published'
      ? [{ key: 'unpublish', icon: EyeOff, run: () => setStatus(course, 'draft') }]
      : []),
    ...(!isEmpty && course.status === 'published'
      ? [{ key: 'archive', icon: Archive, run: () => setStatus(course, 'archived') }]
      : []),
  ].map((item) => ({ ...item, label: t(`education.action.${item.key}`) }))
})
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <Button
      v-for="item in icons"
      :key="item.key"
      variant="outline"
      size="icon"
      :aria-label="item.label"
      :data-tip="item.label"
      @click="item.run"
    >
      <component :is="item.icon" />
    </Button>
    <Button as-child variant="outline">
      <RouterLink :to="{ name: 'education-course-edit', params: { id: course.id } }">
        <Pencil />{{ $t('education.action.edit') }}
      </RouterLink>
    </Button>
    <Button v-if="course.status !== 'published'" @click="setStatus(course, 'published')">
      <Rocket />{{ $t('education.action.publish') }}
    </Button>
  </div>
</template>
