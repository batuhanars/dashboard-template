import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { PUBLISH_TONES } from '@/components/editor/publish-status'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { formatDate, formatNumber } from '@/lib/format'
import type { PostRow } from '../posts'
import { useContentStore } from '../store'
import PostCell from './PostCell.vue'
import PostMenu from './PostMenu.vue'

export function usePostColumns() {
  const { t } = useI18n()
  const store = useContentStore()
  const muted = (text: string) => h('span', { class: 'text-muted-foreground' }, text)

  return computed<ColumnDef<PostRow, unknown>[]>(() => [
    {
      id: 'title',
      accessorFn: ({ title }) => title,
      header: () => t('content.posts.column.title'),
      cell: ({ row }) => h(PostCell, { post: row.original }),
    },
    {
      id: 'status',
      header: () => t('content.posts.column.status'),
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h(StatusBadge, { tone: PUBLISH_TONES[original.status] }, () =>
          t(`editor.status.${original.status}`),
        ),
    },
    {
      id: 'category',
      header: () => t('content.posts.column.category'),
      enableSorting: false,
      cell: ({ row }) => muted(t(`content.category.${row.original.category}`)),
    },
    {
      id: 'author',
      header: () => t('content.posts.column.author'),
      enableSorting: false,
      cell: ({ row }) => muted(store.authorName(row.original.authorId)),
    },
    {
      id: 'date',
      accessorFn: ({ publishAt }) => publishAt,
      header: () => t('content.posts.column.date'),
      cell: ({ row: { original } }) => {
        const isDated = original.status === 'published' || original.status === 'scheduled'
        return h('div', [
          h('p', formatDate(isDated ? original.publishAt : original.updatedAt)),
          h(
            'p',
            { class: 'text-muted-foreground text-xs' },
            t(`content.posts.date.${isDated ? original.status : 'edited'}`),
          ),
        ])
      },
    },
    {
      id: 'reads',
      accessorFn: ({ reads }) => reads,
      header: () => t('content.posts.column.reads'),
      cell: ({ row: { original } }) =>
        original.status === 'published'
          ? h('span', { class: 'tabular-nums' }, formatNumber(original.reads))
          : muted('—'),
    },
    {
      id: 'actions',
      header: () => h('span', { class: 'sr-only' }, t('common.actions')),
      enableSorting: false,
      cell: ({ row }) => h(PostMenu, { post: row.original }),
    },
  ])
}
