<script setup lang="ts">
import { Check, ShieldCheck, X } from 'lucide-vue-next'
import type { User, UserRole } from '@/types/api'

const props = defineProps<{ user: User }>()

const roleDescKey: Record<UserRole, string> = {
  admin: 'users.detail.permissions.adminDesc',
  editor: 'users.detail.permissions.editorDesc',
  viewer: 'users.detail.permissions.viewerDesc',
}

type PermissionEntry = { key: string; allowed: boolean }

const permissionsByRole: Record<UserRole, PermissionEntry[]> = {
  admin: [
    { key: 'users.detail.permissions.cap.userManagement', allowed: true },
    { key: 'users.detail.permissions.cap.systemSettings', allowed: true },
    { key: 'users.detail.permissions.cap.contentManagement', allowed: true },
    { key: 'users.detail.permissions.cap.reports', allowed: true },
  ],
  editor: [
    { key: 'users.detail.permissions.cap.contentCreation', allowed: true },
    { key: 'users.detail.permissions.cap.mediaUpload', allowed: true },
    { key: 'users.detail.permissions.cap.userManagement', allowed: false },
    { key: 'users.detail.permissions.cap.systemSettings', allowed: false },
  ],
  viewer: [
    { key: 'users.detail.permissions.cap.contentView', allowed: true },
    { key: 'users.detail.permissions.cap.reportsView', allowed: true },
    { key: 'users.detail.permissions.cap.editCreate', allowed: false },
    { key: 'users.detail.permissions.cap.userManagement', allowed: false },
  ],
}

const permissions = computed(() => permissionsByRole[props.user.role])
</script>

<template>
  <PanelCard :title="$t('users.detail.permissions.title')" content-class="space-y-5">
    <div class="bg-muted/40 flex items-center gap-3 rounded-lg border p-4">
      <ShieldCheck class="text-primary size-8 shrink-0" aria-hidden="true" />
      <div>
        <p class="font-medium">{{ $t(`users.roles.${user.role}`) }}</p>
        <p class="text-muted-foreground text-sm">{{ $t(roleDescKey[user.role]) }}</p>
      </div>
    </div>
    <ul class="grid gap-3 text-sm sm:grid-cols-2">
      <li v-for="item in permissions" :key="item.key" class="flex items-center gap-2.5">
        <component
          :is="item.allowed ? Check : X"
          class="size-4 shrink-0"
          :class="item.allowed ? 'text-success' : 'text-destructive'"
          aria-hidden="true"
        />
        <span :class="!item.allowed && 'text-muted-foreground line-through'">
          {{ $t(item.key) }}
        </span>
      </li>
    </ul>
  </PanelCard>
</template>
