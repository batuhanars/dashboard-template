import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { formatCurrency, formatDate, formatNumber } from '@/lib/format'
import { provinceName } from '@/lib/turkey-provinces'
import { segmentTone, type CustomerSummary } from '../customers'

export function useCustomerColumns() {
  const { t } = useI18n()
  const text = (value: string) => h('span', { class: 'text-muted-foreground tabular-nums' }, value)

  return computed<ColumnDef<CustomerSummary, unknown>[]>(() => [
    {
      id: 'name',
      accessorFn: ({ name }) => name,
      header: () => t('ecommerce.order.customer'),
      cell: ({ row: { original } }) =>
        h('div', [
          h(
            RouterLink,
            {
              to: { name: 'ecommerce-customer', params: { id: original.id } },
              class: 'text-primary font-semibold hover:underline',
            },
            () => original.name,
          ),
          h('p', { class: 'text-muted-foreground text-xs' }, original.email),
        ]),
    },
    {
      id: 'province',
      header: () => t('ecommerce.customer.province'),
      enableSorting: false,
      cell: ({ row }) => text(provinceName(row.original.province)),
    },
    {
      id: 'orders',
      accessorFn: ({ orders }) => orders.length,
      header: () => t('ecommerce.overview.kpi.orders'),
      cell: ({ row }) => text(formatNumber(row.original.orders.length)),
    },
    {
      id: 'spent',
      accessorFn: ({ spent }) => spent,
      header: () => t('ecommerce.customer.spent'),
      cell: ({ row }) =>
        h('span', { class: 'font-semibold tabular-nums' }, formatCurrency(row.original.spent)),
    },
    {
      id: 'last',
      accessorFn: ({ lastOrderAt }) => lastOrderAt,
      header: () => t('ecommerce.customer.last'),
      cell: ({ row }) => text(formatDate(row.original.lastOrderAt)),
    },
    {
      id: 'segment',
      header: () => t('ecommerce.order.status'),
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h(StatusBadge, { tone: segmentTone[original.segment] }, () =>
          t(`ecommerce.segment.${original.segment}`),
        ),
    },
  ])
}
