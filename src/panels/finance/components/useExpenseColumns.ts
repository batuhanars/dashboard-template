import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { Check } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDate } from '@/lib/format'
import { expenseTone, type ExpenseSummary } from '../expenses'

export function useExpenseColumns(actions: {
  edit: (id: string) => void
  pay: (items: ExpenseSummary[]) => void
}) {
  const { t } = useI18n()
  const text = (value: string) => h('span', { class: 'text-muted-foreground tabular-nums' }, value)

  return computed<ColumnDef<ExpenseSummary, unknown>[]>(() => [
    {
      id: 'title',
      accessorFn: ({ title }) => title,
      header: () => t('finance.expense.title'),
      cell: ({ row: { original } }) =>
        h('div', [
          h(
            'button',
            {
              type: 'button',
              class: 'block text-left font-medium hover:underline',
              onClick: () => actions.edit(original.id),
            },
            original.title,
          ),
          original.supplier
            ? h(
                RouterLink,
                {
                  to: { name: 'finance-account', params: { id: original.supplier.id } },
                  class: 'text-muted-foreground text-xs hover:underline',
                },
                () => original.supplier?.name,
              )
            : null,
        ]),
    },
    {
      id: 'category',
      header: () => t('finance.expense.category'),
      enableSorting: false,
      cell: ({ row }) => text(t(`finance.category.${row.original.category}`)),
    },
    {
      id: 'date',
      accessorFn: ({ date }) => date,
      header: () => t('finance.expense.date'),
      cell: ({ row }) => text(formatDate(row.original.date)),
    },
    {
      id: 'dueDate',
      accessorFn: ({ dueDate }) => dueDate,
      header: () => t('finance.expense.dueDate'),
      cell: ({ row }) => text(formatDate(row.original.dueDate)),
    },
    {
      id: 'state',
      header: () => t('finance.expense.state'),
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h(StatusBadge, { tone: expenseTone[original.state] }, () =>
          t(`finance.expenseState.${original.state}`),
        ),
    },
    {
      id: 'amount',
      accessorFn: ({ amount }) => amount,
      header: () => t('finance.expense.amount'),
      cell: ({ row }) =>
        h('span', { class: 'font-semibold tabular-nums' }, formatCurrency(row.original.amount)),
    },
    {
      id: 'actions',
      header: '',
      enableSorting: false,
      cell: ({ row: { original } }) =>
        original.paidAt
          ? null
          : h(
              Button,
              {
                size: 'icon-sm',
                variant: 'outline',
                'data-tip': t('finance.expense.pay'),
                'aria-label': t('finance.overview.payNamed', { title: original.title }),
                onClick: () => actions.pay([original]),
              },
              () => h(Check),
            ),
    },
  ])
}
