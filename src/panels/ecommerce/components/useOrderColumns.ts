import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import { formatCurrency, formatDateTime } from '@/lib/format'
import { turkeyProvinces } from '@/lib/turkey-provinces'
import { itemCount, orderTotal, type Order } from '../orders'
import OrderStatusBadge from './OrderStatusBadge.vue'

const provinceNames = new Map(turkeyProvinces.map(({ plate, name }) => [plate, name]))

export function useOrderColumns() {
  const { t } = useI18n()
  const text = (value: string) => h('span', { class: 'text-muted-foreground' }, value)

  return computed<ColumnDef<Order, unknown>[]>(() => [
    {
      id: 'no',
      accessorFn: (order) => order.no,
      header: () => t('ecommerce.order.no'),
      cell: ({ row }) =>
        h(
          RouterLink,
          {
            to: { name: 'ecommerce-order', params: { no: row.original.no } },
            class: 'text-primary font-semibold tabular-nums hover:underline',
          },
          () => `#${row.original.no}`,
        ),
    },
    {
      id: 'customer',
      accessorFn: (order) => order.customer.name,
      header: () => t('ecommerce.order.customer'),
      cell: ({ row }) => {
        const { name, province } = row.original.customer
        return h('div', [
          h('p', { class: 'font-medium' }, name),
          h('p', { class: 'text-muted-foreground text-xs' }, provinceNames.get(province)),
        ])
      },
    },
    {
      id: 'date',
      header: () => t('ecommerce.order.date'),
      enableSorting: false,
      cell: ({ row }) => text(formatDateTime(row.original.history.new)),
    },
    {
      id: 'items',
      header: () => t('ecommerce.order.items'),
      enableSorting: false,
      cell: ({ row }) => text(t('ecommerce.pieces', { count: itemCount(row.original) })),
    },
    {
      id: 'payment',
      header: () => t('ecommerce.order.payment'),
      enableSorting: false,
      cell: ({ row }) => text(t(`ecommerce.payment.${row.original.payment}`)),
    },
    {
      id: 'status',
      header: () => t('ecommerce.order.status'),
      enableSorting: false,
      cell: ({ row }) => h(OrderStatusBadge, { status: row.original.status }),
    },
    {
      id: 'total',
      accessorFn: orderTotal,
      header: () => t('ecommerce.order.total'),
      cell: ({ row }) =>
        h(
          'span',
          { class: 'font-semibold tabular-nums' },
          formatCurrency(orderTotal(row.original)),
        ),
    },
  ])
}
