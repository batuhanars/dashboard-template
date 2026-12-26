<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { CalendarDays, Clock, Mail, ShieldCheck, UserX } from 'lucide-vue-next'
import { api } from '@/lib/api'
import { formatDate, formatDateTime } from '@/lib/format'
import UserProfileTab from './components/UserProfileTab.vue'
import UserActivityTab from './components/UserActivityTab.vue'
import UserPermissionsTab from './components/UserPermissionsTab.vue'
import { statusTone } from './user-look'

const TABS = ['profile', 'activity', 'permissions'] as const
type Tab = (typeof TABS)[number]

const { t } = useI18n()
const route = useRoute()
const { param, patch } = useListQuery()

const userId = computed(() => String(route.params.id))
const { data: user, isPending } = useQuery({
  queryKey: computed(() => ['users', 'detail', userId.value]),
  queryFn: () => api.users.detail(userId.value),
})

const tab = computed<Tab>({
  get: () => TABS.find((value) => value === param('tab')) ?? 'profile',
  set: (value) => patch({ tab: value === 'profile' ? undefined : value }),
})
const tabs = computed(() =>
  TABS.map((value) => ({ value, label: t(`users.detail.tabs.${value}`) })),
)
const details = computed(() => {
  if (!user.value) return []
  const { email, role, createdAt, lastActiveAt } = user.value
  return [
    {
      key: 'email',
      icon: Mail,
      label: t('users.columns.email'),
      text: email,
      href: `mailto:${email}`,
    },
    {
      key: 'role',
      icon: ShieldCheck,
      label: t('users.columns.role'),
      text: t(`users.roles.${role}`),
    },
    {
      key: 'createdAt',
      icon: CalendarDays,
      label: t('users.columns.createdAt'),
      text: formatDate(createdAt),
    },
    {
      key: 'lastActive',
      icon: Clock,
      label: t('users.columns.lastActive'),
      text: lastActiveAt ? formatDateTime(lastActiveAt) : t('users.never'),
    },
  ]
})
</script>

<template>
  <div class="space-y-5">
    <BackLink to="users">{{ $t('users.list.title') }}</BackLink>

    <div v-if="isPending" class="space-y-4">
      <Skeleton class="h-10 w-64" />
      <Skeleton class="h-64 rounded-xl" />
    </div>

    <template v-else-if="user">
      <div class="flex items-center gap-3">
        <PersonAvatar :name="user.name" />
        <h1 class="text-xl font-bold tracking-tight">{{ user.name }}</h1>
        <StatusBadge :tone="statusTone[user.status]">
          {{ $t(`users.statuses.${user.status}`) }}
        </StatusBadge>
      </div>
      <div class="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <FolderTabs v-model="tab" :items="tabs">
          <UserProfileTab v-if="tab === 'profile'" :user="user" />
          <UserActivityTab v-else-if="tab === 'activity'" :user-id="userId" />
          <UserPermissionsTab v-else :user="user" />
        </FolderTabs>
        <PanelCard :title="$t('users.detail.summary')"><DetailList :items="details" /></PanelCard>
      </div>
    </template>

    <PanelCard v-else>
      <EmptyState
        :icon="UserX"
        :title="$t('users.detail.notFound')"
        :description="$t('users.detail.notFoundDesc')"
      />
    </PanelCard>
  </div>
</template>
