import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { Pencil } from 'lucide-vue-next'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatNumber } from '@/lib/format'
import ProductStock from './ProductStock.vue'
import type { ProductRow } from './useProductsPage'

export function useProductColumns(onEdit: (product: ProductRow) => void) {
  const { t } = useI18n()

  return computed<ColumnDef<ProductRow, unknown>[]>(() => [
    {
      id: 'name',
      accessorFn: ({ label }) => label,
      header: () => t('ecommerce.products.name'),
      cell: ({ row }) =>
        h('div', [
          h('p', { class: 'font-medium' }, row.original.label),
          h('p', { class: 'text-muted-foreground text-xs' }, row.original.sku),
        ]),
    },
    {
      id: 'category',
      header: () => t('ecommerce.products.category'),
      enableSorting: false,
      cell: ({ row }) =>
        h(
          'span',
          { class: 'text-muted-foreground' },
          t(`ecommerce.category.${row.original.category}`),
        ),
    },
    {
      id: 'price',
      accessorFn: ({ price }) => price,
      header: () => t('ecommerce.products.price'),
      cell: ({ row }) =>
        h('span', { class: 'font-medium tabular-nums' }, formatCurrency(row.original.price)),
    },
    {
      id: 'stock',
      accessorFn: ({ stock }) => stock,
      header: () => t('ecommerce.products.stock'),
      cell: ({ row }) => h(ProductStock, { product: row.original }),
    },
    {
      id: 'sold',
      accessorFn: ({ sold }) => sold,
      header: () => t('ecommerce.products.sold'),
      cell: ({ row }) =>
        h('span', { class: 'text-muted-foreground tabular-nums' }, formatNumber(row.original.sold)),
    },
    {
      id: 'status',
      header: () => t('ecommerce.order.status'),
      enableSorting: false,
      cell: ({ row }) =>
        h(StatusBadge, { tone: row.original.active ? 'success' : 'neutral' }, () =>
          t(row.original.active ? 'ecommerce.products.active' : 'ecommerce.products.inactive'),
        ),
    },
    {
      id: 'actions',
      header: () => h('span', { class: 'sr-only' }, t('common.actions')),
      enableSorting: false,
      cell: ({ row }) =>
        h(
          Button,
          {
            variant: 'ghost',
            size: 'icon-sm',
            'aria-label': t('ecommerce.products.editNamed', { name: row.original.label }),
            onClick: () => onEdit(row.original),
          },
          () => h(Pencil),
        ),
    },
  ])
}
