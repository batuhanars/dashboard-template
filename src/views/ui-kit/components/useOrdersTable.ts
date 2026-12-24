import { h } from 'vue'
import type { ColumnDef, SortingState } from '@tanstack/vue-table'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { seedTransactions } from '@/lib/mocks/data/transactions'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Tone } from '@/lib/tones'
import type { Transaction } from '@/types/api'

const statusTone: Record<Transaction['status'], Tone> = {
  completed: 'success',
  pending: 'warning',
  failed: 'danger',
}

function compare(a: Transaction, b: Transaction, key: keyof Transaction): number {
  const left = a[key]
  const right = b[key]
  return typeof left === 'number' && typeof right === 'number'
    ? left - right
    : String(left).localeCompare(String(right), 'tr')
}

export function useOrdersTable() {
  const { t } = useI18n()

  const search = ref('')
  const sorting = ref<SortingState>([])
  const pagination = ref({ pageIndex: 0, pageSize: 10 })

  const matching = computed(() => {
    const query = search.value.toLocaleLowerCase('tr')
    const rows = seedTransactions.filter((tx) =>
      tx.customerName.toLocaleLowerCase('tr').includes(query),
    )
    const [sort] = sorting.value
    if (!sort) return rows
    const direction = sort.desc ? -1 : 1
    return rows.sort((a, b) => direction * compare(a, b, sort.id as keyof Transaction))
  })

  const pageCount = computed(() => Math.ceil(matching.value.length / pagination.value.pageSize))
  const rows = computed(() => {
    const { pageIndex, pageSize } = pagination.value
    return matching.value.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize)
  })

  const columns = computed<ColumnDef<Transaction, unknown>[]>(() => [
    {
      accessorKey: 'id',
      header: () => t('uiKit.tables.col.order'),
      cell: ({ row }) =>
        h('span', { class: 'text-muted-foreground font-mono text-xs' }, row.original.id),
    },
    {
      accessorKey: 'customerName',
      header: () => t('uiKit.tables.col.customer'),
      cell: ({ row }) => h('span', { class: 'font-medium' }, row.original.customerName),
    },
    {
      accessorKey: 'createdAt',
      header: () => t('uiKit.tables.col.date'),
      cell: ({ row }) =>
        h('span', { class: 'text-muted-foreground' }, formatDate(row.original.createdAt)),
    },
    {
      accessorKey: 'status',
      header: () => t('uiKit.tables.col.status'),
      cell: ({ row }) =>
        h(StatusBadge, { tone: statusTone[row.original.status] }, () =>
          t(`dashboard.txStatus.${row.original.status}`),
        ),
    },
    {
      id: 'amount',
      header: () => t('uiKit.tables.col.amount'),
      // Para birimleri farklı olduğu için tutara göre sıralama yanıltıcı olur
      enableSorting: false,
      cell: ({ row }) =>
        h(
          'span',
          { class: 'font-semibold tabular-nums' },
          formatCurrency(row.original.amount, row.original.currency),
        ),
    },
  ])

  return { search, sorting, pagination, pageCount, rows, columns }
}
