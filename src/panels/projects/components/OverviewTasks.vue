<script setup lang="ts">
import { ArrowRight, CircleCheckBig } from 'lucide-vue-next'
import { useProjectsStore } from '../store'
import DueDate from './DueDate.vue'
import MemberBadge from './MemberBadge.vue'
import type { ProjectsOverview } from './useProjectsOverview'

const props = defineProps<{ overview: ProjectsOverview }>()
const { upcoming } = props.overview
const store = useProjectsStore()
</script>

<template>
  <PanelCard
    :title="$t('projects.overview.upcoming')"
    :subtitle="$t('projects.overview.upcomingDesc')"
    flush
  >
    <template #actions>
      <Button as-child variant="ghost" size="sm" class="-mr-2">
        <RouterLink :to="{ name: 'projects-tasks' }">
          {{ $t('projects.nav.tasks') }}<ArrowRight />
        </RouterLink>
      </Button>
    </template>
    <ul v-if="upcoming.length" class="divide-border/60 divide-y border-t">
      <li v-for="task in upcoming" :key="task.id" class="flex items-center gap-3 px-5 py-2.5">
        <MemberBadge :name="store.memberName(task.assigneeId)" />
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium">{{ task.title }}</p>
          <RouterLink
            :to="{ name: 'projects-project', params: { id: task.projectId } }"
            class="text-muted-foreground block truncate text-xs hover:underline"
          >
            {{ store.findProject(task.projectId)?.name }}
          </RouterLink>
        </div>
        <DueDate :task="task" />
      </li>
    </ul>
    <EmptyState v-else :icon="CircleCheckBig" :title="$t('projects.team.noTasks')" />
  </PanelCard>
</template>
