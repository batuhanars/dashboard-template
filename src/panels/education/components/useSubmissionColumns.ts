import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/format'
import { LATE_DAYS, PASS_SCORE, submissionTone, type SubmissionSummary } from '../assignments'

export function useSubmissionColumns(review: (id: string) => void) {
  const { t } = useI18n()

  function waitingText({ state, waitingDays }: SubmissionSummary) {
    if (state !== 'pending') return null
    const isLate = waitingDays > LATE_DAYS
    return h(
      'p',
      { class: ['text-xs', isLate ? 'text-destructive font-medium' : 'text-muted-foreground'] },
      waitingDays
        ? t('education.assignment.waitingDays', { count: waitingDays })
        : t('education.assignment.today'),
    )
  }

  return computed<ColumnDef<SubmissionSummary, unknown>[]>(() => [
    {
      id: 'student',
      accessorFn: ({ student }) => student.name,
      header: () => t('education.field.student'),
      cell: ({ row: { original } }) =>
        h(
          RouterLink,
          {
            to: { name: 'education-student', params: { id: original.studentId } },
            class: 'font-medium hover:underline',
          },
          () => original.student.name,
        ),
    },
    {
      id: 'assignment',
      accessorFn: ({ assignment }) => assignment.title,
      header: () => t('education.assignment.assignment'),
      cell: ({ row: { original } }) =>
        h('div', [
          h('p', { class: 'font-medium' }, original.assignment.title),
          h('p', { class: 'text-muted-foreground text-xs' }, original.course.title),
        ]),
    },
    {
      id: 'submittedAt',
      accessorFn: ({ submittedAt }) => submittedAt,
      header: () => t('education.assignment.submittedAt'),
      cell: ({ row: { original } }) =>
        h('div', { class: 'tabular-nums' }, [
          h('p', formatDate(original.submittedAt)),
          waitingText(original),
        ]),
    },
    {
      id: 'state',
      header: () => t('education.field.state'),
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h(StatusBadge, { tone: submissionTone[original.state] }, () =>
          t(`education.submissionState.${original.state}`),
        ),
    },
    {
      id: 'score',
      accessorFn: ({ score }) => score,
      header: () => t('education.assignment.score'),
      cell: ({ row: { original } }) =>
        original.score === null
          ? h('span', { class: 'text-muted-foreground' }, '—')
          : h(
              'span',
              {
                class: [
                  'font-semibold tabular-nums',
                  original.score < PASS_SCORE && 'text-destructive',
                ],
              },
              original.score,
            ),
    },
    {
      id: 'actions',
      header: '',
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h(
          Button,
          {
            size: 'sm',
            variant: original.state === 'pending' ? 'outline' : 'ghost',
            'aria-label': t('education.assignment.reviewNamed', {
              name: original.student.name,
              title: original.assignment.title,
            }),
            onClick: () => review(original.id),
          },
          () =>
            t(
              original.state === 'pending'
                ? 'education.assignment.review'
                : 'education.action.edit',
            ),
        ),
    },
  ])
}
