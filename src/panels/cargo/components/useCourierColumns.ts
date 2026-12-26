import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import ProgressBar from '@/components/shared/ProgressBar.vue'
import { formatNumber, formatShare } from '@/lib/format'
import type { CourierRow } from './useCouriersPage'

export function useCourierColumns() {
  const { t } = useI18n()
  const text = (value: string) => h('span', { class: 'text-muted-foreground tabular-nums' }, value)

  return computed<ColumnDef<CourierRow, unknown>[]>(() => [
    {
      id: 'name',
      accessorFn: ({ name }) => name,
      header: () => t('cargo.courier.name'),
      cell: ({ row: { original } }) =>
        h('div', [
          h(
            RouterLink,
            {
              to: { name: 'cargo-courier', params: { id: original.id } },
              class: 'font-medium hover:underline',
            },
            () => original.name,
          ),
          h('p', { class: 'text-muted-foreground text-xs' }, original.branch),
        ]),
    },
    {
      id: 'today',
      header: () => t('cargo.courier.today'),
      enableSorting: false,
      cell: ({ row: { original } }) => {
        const { done, total } = original
        if (!total) return text(t('cargo.courier.noRoute'))
        const label = t('cargo.courier.progress', { done, total })
        return h('div', { class: 'w-40 space-y-1.5' }, [
          h('p', { class: 'text-xs tabular-nums' }, label),
          h(ProgressBar, {
            value: (done / total) * 100,
            label,
            tone: done === total ? 'success' : 'info',
          }),
        ])
      },
    },
    {
      id: 'pending',
      accessorFn: ({ pending }) => pending,
      header: () => t('cargo.courier.pending'),
      cell: ({ row }) => text(formatNumber(row.original.pending)),
    },
    {
      id: 'delivered',
      accessorFn: ({ delivered }) => delivered,
      header: () => t('cargo.courier.delivered30'),
      cell: ({ row }) => text(formatNumber(row.original.delivered)),
    },
    {
      id: 'success',
      accessorFn: ({ success }) => success,
      header: () => t('cargo.courier.success'),
      cell: ({ row: { original } }) =>
        h(
          'span',
          { class: 'font-semibold tabular-nums' },
          original.success === null ? '—' : formatShare(original.success),
        ),
    },
  ])
}
