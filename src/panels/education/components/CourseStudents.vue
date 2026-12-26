<script setup lang="ts">
import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import ProgressBar from '@/components/shared/ProgressBar.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { formatDate, formatShare } from '@/lib/format'
import { foldText } from '@/lib/search'
import type { CourseSummary } from '../courses'
import { enrollmentState, enrollmentTone, progressOf } from '../enrollments'
import { useEducationStore } from '../store'

const props = defineProps<{ course: CourseSummary }>()
const { t } = useI18n()
const store = useEducationStore()

const search = ref('')
const pageIndex = ref(0)
const students = computed(() => {
  const query = foldText(search.value.trim())
  return props.course.enrollments
    .map((enrollment) => ({
      ...enrollment,
      name: store.studentById.get(enrollment.studentId)?.name ?? '',
      email: store.studentById.get(enrollment.studentId)?.email ?? '',
      progress: progressOf(enrollment, props.course.lessonCount),
      state: enrollmentState(enrollment, store.today),
    }))
    .filter(({ name, email }) => foldText(`${name} ${email}`).includes(query))
})
type Row = (typeof students.value)[number]

const { sorting, pageCount, rows } = useListRows(
  students,
  {
    name: (a, b) => a.name.localeCompare(b.name, 'tr'),
    date: (a, b) => a.date.localeCompare(b.date),
    progress: (a, b) => a.progress - b.progress,
    lastActive: (a, b) => a.lastActive.localeCompare(b.lastActive),
  },
  pageIndex,
)

const text = (value: string) => h('span', { class: 'text-muted-foreground tabular-nums' }, value)
const columns = computed<ColumnDef<Row, unknown>[]>(() => [
  {
    id: 'name',
    accessorFn: ({ name }) => name,
    header: () => t('education.field.student'),
    cell: ({ row: { original } }) =>
      h('div', [
        h(
          RouterLink,
          {
            to: { name: 'education-student', params: { id: original.studentId } },
            class: 'font-medium hover:underline',
          },
          () => original.name,
        ),
        h('p', { class: 'text-muted-foreground text-xs' }, original.email),
      ]),
  },
  {
    id: 'date',
    accessorFn: ({ date }) => date,
    header: () => t('education.field.enrolledAt'),
    cell: ({ row }) => text(formatDate(row.original.date)),
  },
  {
    id: 'progress',
    accessorFn: ({ progress }) => progress,
    header: () => t('education.field.progress'),
    cell: ({ row: { original } }) =>
      h('div', { class: 'flex w-36 items-center gap-2' }, [
        h(ProgressBar, {
          value: original.progress,
          tone: original.completedAt ? 'success' : 'info',
          label: t('education.progressOf', { name: original.name }),
        }),
        h(
          'span',
          { class: 'w-10 text-right text-xs tabular-nums' },
          formatShare(original.progress),
        ),
      ]),
  },
  {
    id: 'lastActive',
    accessorFn: ({ lastActive }) => lastActive,
    header: () => t('education.field.lastActive'),
    cell: ({ row }) => text(formatDate(row.original.lastActive)),
  },
  {
    id: 'state',
    header: () => t('education.field.state'),
    enableSorting: false,
    cell: ({ row: { original } }) =>
      h(StatusBadge, { tone: enrollmentTone[original.state] }, () =>
        t(`education.enrollment.${original.state}`),
      ),
  },
])
</script>

<template>
  <section class="min-w-0">
    <h2 class="mb-3 text-sm font-semibold">{{ $t('education.course.students') }}</h2>
    <DataTable
      :columns="columns"
      :data="rows"
      :page-count="pageCount"
      :page-index="pageIndex"
      @update:global-filter="search = $event"
      @update:sorting="sorting = $event"
      @update:pagination="pageIndex = $event.pageIndex"
    />
  </section>
</template>
