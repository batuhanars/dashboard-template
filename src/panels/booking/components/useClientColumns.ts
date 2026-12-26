import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { formatCurrency, formatDate, formatDayMonth, formatNumber } from '@/lib/format'
import { segmentTone, type ClientSummary } from '../clients'

export function useClientColumns() {
  const { t } = useI18n()
  const text = (value: string) => h('span', { class: 'text-muted-foreground tabular-nums' }, value)

  return computed<ColumnDef<ClientSummary, unknown>[]>(() => [
    {
      id: 'name',
      accessorFn: ({ name }) => name,
      header: () => t('booking.field.client'),
      cell: ({ row: { original } }) =>
        h('div', [
          h(
            RouterLink,
            {
              to: { name: 'booking-client', params: { id: original.id } },
              class: 'text-primary font-semibold hover:underline',
            },
            () => original.name,
          ),
          h('p', { class: 'text-muted-foreground text-xs tabular-nums' }, original.phone),
        ]),
    },
    {
      id: 'visits',
      accessorFn: ({ visits }) => visits,
      header: () => t('booking.client.visits'),
      cell: ({ row }) => text(formatNumber(row.original.visits)),
    },
    {
      id: 'last',
      accessorFn: ({ last }) => last,
      header: () => t('booking.client.last'),
      cell: ({ row }) => text(formatDate(row.original.last)),
    },
    {
      id: 'next',
      header: () => t('booking.client.next'),
      enableSorting: false,
      cell: ({ row }) => {
        const { next } = row.original
        return next
          ? h(
              'span',
              { class: 'font-medium tabular-nums' },
              `${formatDayMonth(next.date)} ${next.start}`,
            )
          : text(t('booking.client.none'))
      },
    },
    {
      id: 'spent',
      accessorFn: ({ spent }) => spent,
      header: () => t('booking.client.spent'),
      cell: ({ row }) =>
        h('span', { class: 'font-semibold tabular-nums' }, formatCurrency(row.original.spent)),
    },
    {
      id: 'segment',
      header: () => t('booking.field.status'),
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h(StatusBadge, { tone: segmentTone[original.segment] }, () =>
          t(`booking.segment.${original.segment}`),
        ),
    },
  ])
}
