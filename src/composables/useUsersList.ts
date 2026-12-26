import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type { SortingState } from '@tanstack/vue-table'
import { api } from '@/lib/api'
import { toast } from 'vue-sonner'
import { userRoleSchema, userStatusSchema } from '@/types/api'
import type { User, UserListParams, UserRole, UserStatus } from '@/types/api'

const PAGE_SIZE = 10

export function useUsersList() {
  const { t } = useI18n()
  const queryClient = useQueryClient()
  const { confirm } = useConfirm()

  // ── Süzgeçler: adreste durur, detaydan dönünce liste kaldığı gibi açılır ──

  const { param, filter, search, range, pageIndex } = useListQuery()

  /** Adresteki değer tanınmıyorsa süzgeç yok sayılır. */
  const roleParam = filter('role')
  const filterRole = computed<UserRole | 'all'>({
    get: () => userRoleSchema.safeParse(param('role')).data ?? 'all',
    set: (value) => (roleParam.value = value === 'all' ? '' : value),
  })
  const statusParam = filter('status')
  const filterStatus = computed<UserStatus | 'all'>({
    get: () => userStatusSchema.safeParse(param('status')).data ?? 'all',
    set: (value) => (statusParam.value = value === 'all' ? '' : value),
  })
  const sorting = ref<SortingState>([])

  const params = computed((): UserListParams => {
    const [sort] = sorting.value
    return {
      page: pageIndex.value + 1,
      pageSize: PAGE_SIZE,
      search: search.value || undefined,
      role: filterRole.value === 'all' ? undefined : filterRole.value,
      status: filterStatus.value === 'all' ? undefined : filterStatus.value,
      createdFrom: range.value?.from,
      createdTo: range.value?.to,
      sortBy: sort?.id as keyof User | undefined,
      sortDir: sort?.desc ? 'desc' : 'asc',
    }
  })

  const selectedRows = ref<User[]>([])

  // ── Vue Query ────────────────────────────────────────────────────────────

  const { data, isPending } = useQuery({
    queryKey: computed(() => ['users', 'list', params.value]),
    queryFn: () => api.users.list(params.value),
    // Süzgeç değişirken eski satırlar kalır, tablo yanıp sönmez
    placeholderData: keepPreviousData,
  })

  const pageCount = computed(() => (data.value ? Math.ceil(data.value.total / PAGE_SIZE) : -1))
  // Son sayfadaki kayıtlar silinince boş sayfada kalınmaz
  watch(pageCount, (count) => {
    if (count > 0 && pageIndex.value >= count) pageIndex.value = count - 1
  })

  // ── Mutasyonlar ──────────────────────────────────────────────────────────

  const removeMutation = useMutation({
    mutationFn: (id: string) => api.users.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success(t('users.list.deleted'))
    },
    onError: () => toast.error(t('common.error')),
  })

  const bulkRemoveMutation = useMutation({
    mutationFn: (ids: string[]) => api.users.bulkRemove(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      selectedRows.value = []
      toast.success(t('users.list.bulkRemoved'))
    },
    onError: () => toast.error(t('common.error')),
  })

  const bulkDeactivateMutation = useMutation({
    mutationFn: (ids: string[]) => api.users.bulkDeactivate(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      selectedRows.value = []
      toast.success(t('users.list.bulkDeactivated'))
    },
    onError: () => toast.error(t('common.error')),
  })

  // ── Aksiyon işleyiciler ──────────────────────────────────────────────────

  async function handleDelete(user: User) {
    const ok = await confirm({
      title: t('users.list.confirmRemoveTitle'),
      description: t('users.list.confirmRemoveDesc'),
      confirmLabel: t('common.delete'),
      variant: 'destructive',
    })
    if (ok) removeMutation.mutate(user.id)
  }

  async function handleBulkRemove() {
    const ok = await confirm({
      title: t('users.list.confirmBulkRemoveTitle', { count: selectedRows.value.length }),
      description: t('users.list.confirmRemoveDesc'),
      confirmLabel: t('common.delete'),
      variant: 'destructive',
    })
    if (ok) bulkRemoveMutation.mutate(selectedRows.value.map((u) => u.id))
  }

  async function handleBulkDeactivate() {
    const ok = await confirm({
      title: t('users.list.confirmDeactivateTitle', { count: selectedRows.value.length }),
      description: t('users.list.confirmDeactivateDesc'),
      confirmLabel: t('common.confirm'),
    })
    if (ok) bulkDeactivateMutation.mutate(selectedRows.value.map((u) => u.id))
  }

  return {
    filterRole,
    filterStatus,
    range,
    search,
    sorting,
    pageIndex,
    selectedRows,
    data,
    isPending,
    pageCount,
    bulkRemoveMutation,
    bulkDeactivateMutation,
    handleDelete,
    handleBulkRemove,
    handleBulkDeactivate,
  }
}
