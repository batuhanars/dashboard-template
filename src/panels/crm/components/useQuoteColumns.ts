import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { RouterLink } from 'vue-router'
import { formatCurrency, formatDate } from '@/lib/format'
import QuoteStateBadge from './QuoteStateBadge.vue'
import type { QuoteRow } from './useQuotesPage'

export function useQuoteColumns() {
  const { t } = useI18n()
  const text = (value: string) => h('span', { class: 'text-muted-foreground tabular-nums' }, value)

  return computed<ColumnDef<QuoteRow, unknown>[]>(() => [
    {
      id: 'no',
      accessorFn: ({ no }) => no,
      header: () => t('crm.quote.no'),
      cell: ({ row }) =>
        h(
          RouterLink,
          {
            to: { name: 'crm-quote', params: { no: row.original.no } },
            class: 'text-primary font-semibold tabular-nums hover:underline',
          },
          () => row.original.no,
        ),
    },
    {
      id: 'company',
      accessorFn: ({ company }) => company,
      header: () => t('crm.field.company'),
      cell: ({ row: { original } }) =>
        h('div', [
          h('p', { class: 'font-medium' }, original.company),
          h(
            'p',
            { class: 'text-muted-foreground text-xs' },
            original.lines.map(({ product }) => t(`crm.product.${product}`)).join(', '),
          ),
        ]),
    },
    {
      id: 'createdAt',
      accessorFn: ({ createdAt }) => createdAt,
      header: () => t('crm.quote.date'),
      cell: ({ row }) => text(formatDate(row.original.createdAt)),
    },
    {
      id: 'validUntil',
      accessorFn: ({ validUntil }) => validUntil,
      header: () => t('crm.quote.validUntil'),
      cell: ({ row }) => text(formatDate(row.original.validUntil)),
    },
    {
      id: 'state',
      header: () => t('crm.field.status'),
      enableSorting: false,
      cell: ({ row }) => h(QuoteStateBadge, { quote: row.original }),
    },
    {
      id: 'net',
      accessorFn: ({ net }) => net,
      header: () => t('crm.quote.net'),
      cell: ({ row }) =>
        h('span', { class: 'font-semibold tabular-nums' }, formatCurrency(row.original.net)),
    },
  ])
}
