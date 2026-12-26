import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import { formatCurrency, formatDateTime, formatDayMonth } from '@/lib/format'
import { acceptedAt, isLate, statusOf, trackingText, type Shipment } from '../shipments'
import { useCargoStore } from '../store'
import ShipmentStatusBadge from './ShipmentStatusBadge.vue'

export function useShipmentColumns() {
  const { t } = useI18n()
  const store = useCargoStore()
  const small = (value: string) => h('p', { class: 'text-muted-foreground text-xs' }, value)

  return computed<ColumnDef<Shipment, unknown>[]>(() => [
    {
      id: 'no',
      header: () => t('cargo.shipment.no'),
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h('div', [
          h(
            RouterLink,
            {
              to: { name: 'cargo-shipment', params: { no: original.no } },
              class: 'text-primary font-semibold tabular-nums hover:underline',
            },
            () => trackingText(original.no),
          ),
          small(formatDateTime(acceptedAt(original))),
        ]),
    },
    {
      id: 'recipient',
      accessorFn: ({ recipient }) => recipient.name,
      header: () => t('cargo.shipment.recipient'),
      cell: ({ row: { original } }) =>
        h('div', [
          h('p', { class: 'font-medium' }, original.recipient.name),
          small(t('cargo.shipment.fromSender', { name: original.sender.name })),
        ]),
    },
    {
      id: 'route',
      header: () => t('cargo.shipment.route'),
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h('div', [
          h('p', store.branchName(original.toId)),
          small(store.branchName(original.fromId)),
        ]),
    },
    {
      id: 'status',
      header: () => t('cargo.shipment.status'),
      enableSorting: false,
      cell: ({ row }) => h(ShipmentStatusBadge, { status: statusOf(row.original) }),
    },
    {
      id: 'promised',
      accessorFn: ({ promisedAt }) => promisedAt,
      header: () => t('cargo.shipment.promised'),
      cell: ({ row: { original } }) =>
        h(
          'span',
          {
            class: isLate(original, store.now)
              ? 'text-destructive font-medium'
              : 'text-muted-foreground',
          },
          formatDayMonth(original.promisedAt),
        ),
    },
    {
      id: 'price',
      accessorFn: ({ price }) => price,
      header: () => t('cargo.shipment.price'),
      cell: ({ row: { original } }) =>
        h('div', [
          h('p', { class: 'font-semibold tabular-nums' }, formatCurrency(original.price)),
          small(t(`cargo.service.${original.service}`)),
        ]),
    },
  ])
}
