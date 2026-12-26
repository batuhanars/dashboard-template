import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import { formatNumber, formatShare } from '@/lib/format'
import type { BranchRow } from './useBranchesPage'

export function useBranchColumns() {
  const { t } = useI18n()

  const countColumn = (id: 'outgoing' | 'incoming' | 'waiting'): ColumnDef<BranchRow, unknown> => ({
    id,
    accessorFn: (branch) => branch[id],
    header: () => t(`cargo.branch.${id}`),
    cell: ({ row }) =>
      h('span', { class: 'text-muted-foreground tabular-nums' }, formatNumber(row.original[id])),
  })

  return computed<ColumnDef<BranchRow, unknown>[]>(() => [
    {
      id: 'name',
      accessorFn: ({ name }) => name,
      header: () => t('cargo.shipment.branch'),
      cell: ({ row: { original } }) =>
        h(
          RouterLink,
          {
            to: { name: 'cargo-shipments', query: { branch: original.id } },
            class: 'font-medium hover:underline',
          },
          () => original.name,
        ),
    },
    countColumn('outgoing'),
    countColumn('incoming'),
    countColumn('waiting'),
    {
      id: 'onTime',
      accessorFn: ({ onTime }) => onTime,
      header: () => t('cargo.branch.onTime'),
      cell: ({ row: { original } }) =>
        h(
          'span',
          { class: 'font-semibold tabular-nums' },
          original.onTime === null ? '—' : formatShare(original.onTime),
        ),
    },
    {
      id: 'couriers',
      header: () => t('cargo.branch.couriers'),
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h(
          RouterLink,
          {
            to: { name: 'cargo-couriers', query: { branch: original.id } },
            class: 'text-primary tabular-nums hover:underline',
          },
          () => formatNumber(original.couriers),
        ),
    },
  ])
}
