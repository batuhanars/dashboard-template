<script setup lang="ts">
import type { DateRange } from '@/lib/date-range'
import { userRoleSchema, type UserRole } from '@/types/api'

const role = defineModel<UserRole | 'all'>('role', { required: true })
const range = defineModel<DateRange | null>('range', { required: true })
</script>

<template>
  <div class="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
    <Select v-model="role">
      <SelectTrigger class="w-full sm:w-44" :aria-label="$t('users.columns.role')">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{{ $t('users.list.allRoles') }}</SelectItem>
        <SelectItem v-for="item in userRoleSchema.options" :key="item" :value="item">
          {{ $t(`users.roles.${item}`) }}
        </SelectItem>
      </SelectContent>
    </Select>
    <DateRangePicker
      v-model="range"
      class="w-full sm:w-64"
      :placeholder="$t('users.list.createdRange')"
      clearable
      align="end"
    />
  </div>
</template>
