import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import { formatNumber } from '@/lib/format'
import { formatDuration, formatRate } from './format'
import type { PageTableRow } from './usePagesTable'

export function usePageColumns() {
  const { t } = useI18n()
  const number = (text: string, tone = '') => h('span', { class: `tabular-nums ${tone}` }, text)

  function changeCell(change: number | undefined) {
    if (change === undefined) return number('—', 'text-muted-foreground')
    const text = `${change > 0 ? '+' : ''}${formatRate(change)}`
    return number(text, change < 0 ? 'text-destructive' : 'text-success')
  }

  return computed<ColumnDef<PageTableRow, unknown>[]>(() => [
    {
      id: 'page',
      header: () => t('analytics.pages.page'),
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h('div', [
          h(
            RouterLink,
            {
              to: { name: 'analytics-page', params: { id: original.id } },
              class: 'font-medium hover:underline',
            },
            () => original.title,
          ),
          h('p', { class: 'text-muted-foreground text-xs' }, original.path),
        ]),
    },
    {
      id: 'views',
      accessorFn: ({ views }) => views,
      header: () => t('analytics.pages.views'),
      cell: ({ row }) => number(formatNumber(row.original.views), 'font-semibold'),
    },
    {
      id: 'change',
      accessorFn: ({ change }) => change,
      header: () => t('analytics.pages.change'),
      cell: ({ row }) => changeCell(row.original.change),
    },
    {
      id: 'sessions',
      accessorFn: ({ sessions }) => sessions,
      header: () => t('analytics.sessions'),
      cell: ({ row }) => number(formatNumber(row.original.sessions)),
    },
    {
      id: 'time',
      accessorFn: ({ time }) => time,
      header: () => t('analytics.pages.time'),
      cell: ({ row }) => number(formatDuration(row.original.time)),
    },
    {
      id: 'exitRate',
      accessorFn: ({ exitRate }) => exitRate,
      header: () => t('analytics.pages.exitRate'),
      cell: ({ row }) => number(formatRate(row.original.exitRate)),
    },
  ])
}
