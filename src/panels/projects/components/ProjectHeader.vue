<script setup lang="ts">
import { CircleCheckBig, Pause, Pencil, Play, Plus } from 'lucide-vue-next'
import type { ProjectStatus } from '../projects'
import { useProjectsStore } from '../store'
import ProjectBadge from './ProjectBadge.vue'
import ProjectSheet from './ProjectSheet.vue'
import type { ProjectSummary } from './useProjectSummary'
import { useUndoable } from './useUndoable'

const props = defineProps<{ project: ProjectSummary }>()
defineEmits<{ addTask: [] }>()

const { t } = useI18n()
const store = useProjectsStore()
const run = useUndoable()
const editing = ref(false)

const setStatus = (status: ProjectStatus) =>
  run(t(`projects.toast.status.${status}`, { name: props.project.name }), () =>
    store.setStatus(props.project.id, status),
  )
</script>

<template>
  <header>
    <BackLink to="projects-list">{{ $t('projects.nav.list') }}</BackLink>
    <div class="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <div>
        <div class="flex flex-wrap items-center gap-2.5">
          <h1 class="text-xl font-bold tracking-tight">{{ project.name }}</h1>
          <ProjectBadge :project="project" />
        </div>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ project.client }}</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <Button variant="outline" @click="editing = true">
          <Pencil />{{ $t('projects.edit.short') }}
        </Button>
        <Button v-if="project.status === 'active'" variant="outline" @click="setStatus('paused')">
          <Pause />{{ $t('projects.action.pause') }}
        </Button>
        <Button v-else variant="outline" @click="setStatus('active')">
          <Play />{{ $t('projects.action.resume') }}
        </Button>
        <!-- Açık görevi kalan proje bitirilemez -->
        <Button
          v-if="project.status === 'active' && project.taskCount && !project.openCount"
          @click="setStatus('done')"
        >
          <CircleCheckBig />{{ $t('projects.action.finish') }}
        </Button>
        <Button v-else-if="project.status !== 'done'" @click="$emit('addTask')">
          <Plus />{{ $t('projects.form.new') }}
        </Button>
      </div>
    </div>
    <ProjectSheet v-model:open="editing" :project="project" />
  </header>
</template>
