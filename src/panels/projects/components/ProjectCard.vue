<script setup lang="ts">
import { CalendarDays, CircleAlert, ListTodo } from 'lucide-vue-next'
import { formatDayMonth, formatShare } from '@/lib/format'
import { projectEnd, projectStart } from '../projects'
import { useProjectsStore } from '../store'
import MemberBadge from './MemberBadge.vue'
import ProjectBadge from './ProjectBadge.vue'
import type { ProjectSummary } from './useProjectSummary'

const MAX_FACES = 5

const props = defineProps<{ project: ProjectSummary }>()
const store = useProjectsStore()
const faces = computed(() => props.project.memberIds.slice(0, MAX_FACES))
const hiddenCount = computed(() => props.project.memberIds.length - faces.value.length)
</script>

<template>
  <article
    class="group bg-card has-[a:focus-visible]:ring-ring/50 relative flex flex-col rounded-xl border p-5 shadow-xs transition-shadow hover:shadow-md has-[a:focus-visible]:ring-3"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <h3 class="font-semibold text-balance">
          <!-- Bağlantı bütün kartı kaplar -->
          <RouterLink
            :to="{ name: 'projects-project', params: { id: project.id } }"
            class="outline-none group-hover:underline after:absolute after:inset-0"
          >
            {{ project.name }}
          </RouterLink>
        </h3>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ project.client }}</p>
      </div>
      <ProjectBadge class="shrink-0" :project="project" />
    </div>
    <div class="mt-auto pt-5">
      <p class="mb-1.5 flex justify-between text-xs">
        <span class="text-muted-foreground">{{ $t('projects.progress') }}</span>
        <span class="font-semibold tabular-nums">{{ formatShare(project.progress) }}</span>
      </p>
      <ProgressBar
        :value="project.progress"
        :label="$t('projects.progress')"
        :tone="project.status === 'done' ? 'success' : 'info'"
      />
    </div>
    <div class="text-muted-foreground mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
      <span class="flex items-center gap-1.5 tabular-nums">
        <CalendarDays class="size-3.5" aria-hidden="true" />
        {{ formatDayMonth(projectStart(project)) }} – {{ formatDayMonth(projectEnd(project)) }}
      </span>
      <span
        v-if="project.lateCount && project.status === 'active'"
        class="text-destructive flex items-center gap-1.5 font-medium"
      >
        <CircleAlert class="size-3.5" aria-hidden="true" />
        {{ $t('projects.lateCount', project.lateCount) }}
      </span>
      <span v-else-if="project.openCount" class="flex items-center gap-1.5">
        <ListTodo class="size-3.5" aria-hidden="true" />
        {{ $t('projects.openCount', project.openCount) }}
      </span>
      <span v-if="faces.length" class="ml-auto flex items-center">
        <MemberBadge
          v-for="id in faces"
          :key="id"
          :name="store.memberName(id)"
          class="ring-card bg-muted! -ml-1 ring-2"
        />
        <span v-if="hiddenCount" class="ml-1.5 tabular-nums">+{{ hiddenCount }}</span>
      </span>
    </div>
  </article>
</template>
