import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import PersonAvatar from '@/components/shared/PersonAvatar.vue'
import ProgressBar from '@/components/shared/ProgressBar.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { formatCurrency, formatDate, formatShare } from '@/lib/format'
import { studentTone, type StudentSummary } from '../students'

export function useStudentColumns() {
  const { t } = useI18n()
  const text = (value: string) => h('span', { class: 'text-muted-foreground tabular-nums' }, value)

  return computed<ColumnDef<StudentSummary, unknown>[]>(() => [
    {
      id: 'name',
      accessorFn: ({ name }) => name,
      header: () => t('education.field.student'),
      cell: ({ row: { original } }) =>
        h('div', { class: 'flex items-center gap-3' }, [
          h(PersonAvatar, { name: original.name }),
          h('div', [
            h(
              RouterLink,
              {
                to: { name: 'education-student', params: { id: original.id } },
                class: 'text-primary font-semibold hover:underline',
              },
              () => original.name,
            ),
            h('p', { class: 'text-muted-foreground text-xs' }, original.email),
          ]),
        ]),
    },
    {
      id: 'courses',
      accessorFn: ({ enrollments }) => enrollments.length,
      header: () => t('education.student.courseCount'),
      cell: ({ row: { original } }) =>
        text(
          original.enrollments.length
            ? t('education.student.courseCountValue', {
                done: original.completedCount,
                total: original.enrollments.length,
              })
            : '—',
        ),
    },
    {
      id: 'progress',
      accessorFn: ({ progress }) => progress,
      header: () => t('education.student.progress'),
      cell: ({ row: { original } }) =>
        original.progress === null
          ? text('—')
          : h('div', { class: 'flex w-36 items-center gap-2' }, [
              h(ProgressBar, {
                value: original.progress,
                tone: original.state === 'completed' ? 'success' : 'info',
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
      cell: ({ row }) => text(row.original.lastActive ? formatDate(row.original.lastActive) : '—'),
    },
    {
      id: 'state',
      header: () => t('education.field.state'),
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h(StatusBadge, { tone: studentTone[original.state] }, () =>
          t(`education.studentState.${original.state}`),
        ),
    },
    {
      id: 'paid',
      accessorFn: ({ paid }) => paid,
      header: () => t('education.student.paid'),
      cell: ({ row }) =>
        h('span', { class: 'font-medium tabular-nums' }, formatCurrency(row.original.paid)),
    },
  ])
}
