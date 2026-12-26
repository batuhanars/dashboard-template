import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { formatCurrency, formatDate } from '@/lib/format'
import { segmentTone, type CustomerSummary } from '../customers'

export function useCustomerColumns() {
  const { t } = useI18n()
  const text = (value: string) => h('span', { class: 'text-muted-foreground tabular-nums' }, value)

  return computed<ColumnDef<CustomerSummary, unknown>[]>(() => [
    {
      id: 'name',
      accessorFn: ({ name }) => name,
      header: () => t('crm.field.company'),
      cell: ({ row: { original } }) =>
        h('div', [
          h(
            RouterLink,
            {
              to: { name: 'crm-customer', params: { id: original.id } },
              class: 'text-primary font-semibold hover:underline',
            },
            () => original.name,
          ),
          h('p', { class: 'text-muted-foreground text-xs' }, original.contact.name),
        ]),
    },
    {
      id: 'sector',
      header: () => t('crm.field.sector'),
      enableSorting: false,
      cell: ({ row }) => text(t(`crm.sector.${row.original.sector}`)),
    },
    {
      id: 'open',
      accessorFn: ({ openValue }) => openValue,
      header: () => t('crm.customer.open'),
      cell: ({ row: { original } }) =>
        original.openCount
          ? h('div', { class: 'tabular-nums' }, [
              h('p', { class: 'font-medium' }, formatCurrency(original.openValue)),
              h(
                'p',
                { class: 'text-muted-foreground text-xs' },
                t('crm.overview.deals', { count: original.openCount }),
              ),
            ])
          : text('—'),
    },
    {
      id: 'won',
      accessorFn: ({ wonValue }) => wonValue,
      header: () => t('crm.customer.won'),
      cell: ({ row }) =>
        h('span', { class: 'font-semibold tabular-nums' }, formatCurrency(row.original.wonValue)),
    },
    {
      id: 'lastWin',
      accessorFn: ({ lastWin }) => lastWin,
      header: () => t('crm.customer.lastWin'),
      cell: ({ row }) => text(formatDate(row.original.lastWin)),
    },
    {
      id: 'segment',
      header: () => t('crm.field.status'),
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h(StatusBadge, { tone: segmentTone[original.segment] }, () =>
          t(`crm.segment.${original.segment}`),
        ),
    },
  ])
}
