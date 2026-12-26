import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import { formatCurrency, formatDate } from '@/lib/format'
import type { InvoiceSummary } from '../invoices'
import InvoiceStateBadge from './InvoiceStateBadge.vue'

export function useInvoiceColumns() {
  const { t } = useI18n()
  const text = (value: string) => h('span', { class: 'text-muted-foreground tabular-nums' }, value)
  const hint = (value: string, tone = 'text-muted-foreground') =>
    h('p', { class: `${tone} text-xs tabular-nums` }, value)

  return computed<ColumnDef<InvoiceSummary, unknown>[]>(() => [
    {
      id: 'no',
      accessorFn: ({ no }) => no,
      header: () => t('finance.invoice.no'),
      cell: ({ row }) =>
        h(
          RouterLink,
          {
            to: { name: 'finance-invoice', params: { no: row.original.no } },
            class: 'text-primary font-semibold tabular-nums hover:underline',
          },
          () => row.original.no,
        ),
    },
    {
      id: 'contact',
      accessorFn: ({ contact }) => contact.name,
      header: () => t('finance.invoice.customer'),
      cell: ({ row: { original } }) =>
        h('div', [
          h('p', { class: 'font-medium' }, original.contact.name),
          hint(original.contact.person),
        ]),
    },
    {
      id: 'issueDate',
      accessorFn: ({ issueDate }) => issueDate,
      header: () => t('finance.invoice.issueDate'),
      cell: ({ row }) => text(formatDate(row.original.issueDate)),
    },
    {
      id: 'dueDate',
      accessorFn: ({ dueDate }) => dueDate,
      header: () => t('finance.invoice.dueDate'),
      cell: ({ row: { original } }) =>
        h('div', [
          text(formatDate(original.dueDate)),
          original.daysLate
            ? hint(t('finance.daysLate', { count: original.daysLate }), 'text-destructive')
            : null,
        ]),
    },
    {
      id: 'state',
      header: () => t('finance.invoice.state'),
      enableSorting: false,
      cell: ({ row }) => h(InvoiceStateBadge, { state: row.original.state }),
    },
    {
      id: 'total',
      accessorFn: ({ total }) => total,
      header: () => t('finance.invoice.total'),
      cell: ({ row: { original } }) =>
        h('div', [
          h('p', { class: 'font-semibold tabular-nums' }, formatCurrency(original.total)),
          original.paid && original.remaining
            ? hint(t('finance.invoice.remainingOf', { amount: formatCurrency(original.remaining) }))
            : null,
        ]),
    },
  ])
}
