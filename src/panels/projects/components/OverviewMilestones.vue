<script setup lang="ts">
import { formatDayMonth } from '@/lib/format'
import { chartColorClass } from '@/lib/chart-colors'
import { phaseColor } from '../projects'
import type { ProjectsOverview } from './useProjectsOverview'

const props = defineProps<{ overview: ProjectsOverview }>()
const { milestones } = props.overview
</script>

<template>
  <PanelCard
    :title="$t('projects.overview.milestones')"
    :subtitle="$t('projects.overview.milestonesDesc')"
    flush
  >
    <ul v-if="milestones.length" class="divide-border/60 divide-y border-t">
      <li
        v-for="{ id, project, phase, days } in milestones"
        :key="id"
        class="flex items-center gap-3 px-5 py-2.5"
      >
        <span
          class="size-2.5 shrink-0 rounded-full"
          :class="chartColorClass[phaseColor[phase.id]].dot"
        />
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium">{{ $t(`projects.phase.${phase.id}`) }}</p>
          <RouterLink
            :to="{ name: 'projects-project', params: { id: project.id } }"
            class="text-muted-foreground block truncate text-xs hover:underline"
          >
            {{ project.name }}
          </RouterLink>
        </div>
        <span class="text-right text-xs tabular-nums">
          <span class="block font-medium">{{ formatDayMonth(phase.end) }}</span>
          <span class="text-muted-foreground">
            {{ days ? $t('projects.overview.daysLeft', days) : $t('common.today') }}
          </span>
        </span>
      </li>
    </ul>
    <EmptyState v-else :title="$t('common.noRecords')" />
  </PanelCard>
</template>
