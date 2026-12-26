import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { Switch } from '@/components/ui/switch'
import { formatCurrency, formatNumber } from '@/lib/format'
import type { MenuEditor } from './useMenuEditor'
import type { MenuRow } from './useMenuPage'

export function useMenuColumns({ start, setAvailable }: MenuEditor) {
  const { t } = useI18n()
  const text = (value: string) => h('span', { class: 'text-muted-foreground tabular-nums' }, value)

  return computed<ColumnDef<MenuRow, unknown>[]>(() => [
    {
      id: 'name',
      accessorFn: ({ name }) => name,
      header: () => t('restaurant.menuPage.name'),
      cell: ({ row: { original } }) =>
        h('div', [
          h(
            'button',
            {
              type: 'button',
              class: [
                'block text-left font-medium hover:underline',
                !original.available && 'text-muted-foreground',
              ],
              onClick: () => start(original),
            },
            original.name,
          ),
          h(
            'p',
            { class: 'text-muted-foreground text-xs' },
            t(`restaurant.category.${original.category}`),
          ),
        ]),
    },
    {
      id: 'prep',
      accessorFn: ({ prepMinutes }) => prepMinutes,
      header: () => t('restaurant.menuPage.prep'),
      cell: ({ row }) => text(t('restaurant.minutes', { count: row.original.prepMinutes })),
    },
    {
      id: 'sold',
      accessorFn: ({ sold }) => sold,
      header: () => t('restaurant.menuPage.sold'),
      cell: ({ row }) => text(formatNumber(row.original.sold)),
    },
    {
      id: 'price',
      accessorFn: ({ price }) => price,
      header: () => t('restaurant.menuPage.priceColumn'),
      cell: ({ row }) =>
        h('span', { class: 'font-semibold tabular-nums' }, formatCurrency(row.original.price)),
    },
    {
      id: 'available',
      header: () => t('restaurant.menuPage.available'),
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h(Switch, {
          modelValue: original.available,
          'aria-label': t('restaurant.menuPage.toggle', { name: original.name }),
          'onUpdate:modelValue': (value: boolean) => setAvailable(original, value),
        }),
    },
  ])
}
