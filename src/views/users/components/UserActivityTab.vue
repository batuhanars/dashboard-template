<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { History } from 'lucide-vue-next'
import { api } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import { toneClass } from '@/lib/tones'
import { activityLook } from '../user-look'

const SKELETON_ROWS = 5
const props = defineProps<{ userId: string }>()

const { data: activities, isPending } = useQuery({
  queryKey: computed(() => ['users', 'activities', props.userId]),
  queryFn: () => api.users.activities(props.userId),
})
</script>

<template>
  <PanelCard :title="$t('users.detail.activity.title')" flush>
    <div v-if="isPending" class="space-y-3 px-5 pb-5">
      <Skeleton v-for="i in SKELETON_ROWS" :key="i" class="h-10 rounded-lg" />
    </div>
    <ul v-else-if="activities?.length" class="divide-border/60 divide-y border-t">
      <li v-for="item in activities" :key="item.id" class="flex items-center gap-3 px-5 py-3">
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-lg"
          :class="toneClass[activityLook[item.type].tone]"
        >
          <component :is="activityLook[item.type].icon" class="size-4" aria-hidden="true" />
        </span>
        <p class="min-w-0 flex-1 text-sm">{{ item.description }}</p>
        <time class="text-muted-foreground shrink-0 text-xs" :datetime="item.createdAt">
          {{ formatDateTime(item.createdAt) }}
        </time>
      </li>
    </ul>
    <EmptyState v-else :icon="History" :title="$t('users.detail.activity.empty')" />
  </PanelCard>
</template>
