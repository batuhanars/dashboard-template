import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Account } from '../accounts'
import AccountBalance from './AccountBalance.vue'

export function useAccountColumns() {
  const { t } = useI18n()
  const text = (value: string) => h('span', { class: 'text-muted-foreground tabular-nums' }, value)

  return computed<ColumnDef<Account, unknown>[]>(() => [
    {
      id: 'name',
      accessorFn: ({ name }) => name,
      header: () => t('finance.account.name'),
      cell: ({ row: { original } }) =>
        h('div', [
          h(
            RouterLink,
            {
              to: { name: 'finance-account', params: { id: original.id } },
              class: 'text-primary font-semibold hover:underline',
            },
            () => original.name,
          ),
          h('p', { class: 'text-muted-foreground text-xs' }, original.person),
        ]),
    },
    {
      id: 'kind',
      header: () => t('finance.account.kindLabel'),
      enableSorting: false,
      cell: ({ row }) => text(t(`finance.account.kind.${row.original.kind}`)),
    },
    {
      id: 'lastDate',
      accessorFn: ({ lastDate }) => lastDate,
      header: () => t('finance.account.lastDate'),
      cell: ({ row }) => text(formatDate(row.original.lastDate)),
    },
    {
      id: 'overdue',
      accessorFn: ({ overdue }) => overdue,
      header: () => t('finance.account.overdue'),
      cell: ({ row: { original } }) =>
        original.overdue
          ? h(
              'span',
              { class: 'text-destructive font-medium tabular-nums' },
              formatCurrency(original.overdue),
            )
          : text('—'),
    },
    {
      id: 'balance',
      accessorFn: ({ balance }) => balance,
      header: () => t('finance.account.balance'),
      cell: ({ row }) => h(AccountBalance, { balance: row.original.balance }),
    },
  ])
}
