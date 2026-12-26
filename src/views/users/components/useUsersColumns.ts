import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { Trash2 } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'
import PersonAvatar from '@/components/shared/PersonAvatar.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/format'
import type { User } from '@/types/api'
import { roleTone, statusTone } from '../user-look'

export function useUsersColumns(onDelete: (user: User) => void) {
  const { t } = useI18n()
  const muted = (text: string) => h('span', { class: 'text-muted-foreground' }, text)

  return computed<ColumnDef<User, unknown>[]>(() => [
    {
      accessorKey: 'name',
      header: () => t('users.columns.name'),
      cell: ({ row: { original } }) =>
        h('div', { class: 'flex items-center gap-3' }, [
          h(PersonAvatar, { name: original.name }),
          h('div', { class: 'min-w-0' }, [
            h(
              RouterLink,
              {
                to: { name: 'user-detail', params: { id: original.id } },
                class: 'font-medium hover:underline',
              },
              () => original.name,
            ),
            h('p', { class: 'text-muted-foreground text-xs' }, original.email),
          ]),
        ]),
    },
    {
      accessorKey: 'role',
      header: () => t('users.columns.role'),
      cell: ({ row: { original } }) =>
        h(StatusBadge, { tone: roleTone[original.role], dot: false }, () =>
          t(`users.roles.${original.role}`),
        ),
    },
    {
      accessorKey: 'status',
      header: () => t('users.columns.status'),
      cell: ({ row: { original } }) =>
        h(StatusBadge, { tone: statusTone[original.status] }, () =>
          t(`users.statuses.${original.status}`),
        ),
    },
    {
      accessorKey: 'lastActiveAt',
      header: () => t('users.columns.lastActive'),
      cell: ({ row: { original } }) =>
        muted(original.lastActiveAt ? formatDate(original.lastActiveAt) : t('users.never')),
    },
    {
      accessorKey: 'createdAt',
      header: () => t('users.columns.createdAt'),
      cell: ({ row: { original } }) => muted(formatDate(original.createdAt)),
    },
    {
      id: 'actions',
      header: () => null,
      enableSorting: false,
      cell: ({ row: { original } }) =>
        h(
          Button,
          {
            variant: 'ghost',
            size: 'icon',
            class: 'text-muted-foreground hover:text-destructive',
            'aria-label': `${original.name}: ${t('users.actions.delete')}`,
            onClick: () => onDelete(original),
          },
          () => h(Trash2),
        ),
    },
  ])
}
