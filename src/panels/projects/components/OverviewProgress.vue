<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import { formatDayMonth, formatShare } from '@/lib/format'
import { healthTone, projectEnd } from '../projects'
import ProjectBadge from './ProjectBadge.vue'
import type { ProjectsOverview } from './useProjectsOverview'

const props = defineProps<{ overview: ProjectsOverview }>()
const { active } = props.overview
</script>

<template>
  <PanelCard
    :title="$t('projects.overview.active')"
    :subtitle="$t('projects.overview.activeDesc')"
    flush
  >
    <template #actions>
      <Button as-child variant="ghost" size="sm" class="-mr-2">
        <RouterLink :to="{ name: 'projects-list', query: { view: 'timeline' } }">
          {{ $t('projects.list.timeline') }}<ArrowRight />
        </RouterLink>
      </Button>
    </template>
    <ul class="divide-border/60 divide-y border-t">
      <li
        v-for="project in active"
        :key="project.id"
        class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-3 sm:grid-cols-[minmax(0,1fr)_16rem_4rem_7rem]"
      >
        <div class="min-w-0">
          <RouterLink
            :to="{ name: 'projects-project', params: { id: project.id } }"
            class="block truncate text-sm font-medium hover:underline"
          >
            {{ project.name }}
          </RouterLink>
          <p class="text-muted-foreground truncate text-xs">{{ project.client }}</p>
        </div>
        <div class="flex items-center gap-2 max-sm:order-1">
          <ProgressBar
            :value="project.progress"
            :label="project.name"
            :tone="healthTone[project.health]"
          />
          <span class="w-9 text-right text-xs font-semibold tabular-nums">
            {{ formatShare(project.progress) }}
          </span>
        </div>
        <span class="text-muted-foreground text-right text-xs tabular-nums max-sm:order-2">
          {{ formatDayMonth(projectEnd(project)) }}
        </span>
        <span class="flex justify-end"><ProjectBadge :project="project" /></span>
      </li>
    </ul>
  </PanelCard>
</template>
