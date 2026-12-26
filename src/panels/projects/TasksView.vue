<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import TaskCard from './components/TaskCard.vue'
import TaskSheet from './components/TaskSheet.vue'
import { useTaskEditor } from './components/useTaskEditor'
import { AHEAD_DAYS, DONE_DAYS, useTaskBoard } from './components/useTaskBoard'
import { useProjectsStore } from './store'
import type { TaskStatus } from './tasks'

const store = useProjectsStore()
const board = useTaskBoard()
const { search, memberId, projectId, draggingId, announcement, columns, move } = board
const editor = useTaskEditor()

const activeProjects = computed(() => store.projects.filter(({ status }) => status === 'active'))
/** Yeni görev, panoda seçili proje ve kişiyle açılır. */
const create = (status?: TaskStatus) =>
  editor.create({
    ...(status && { status }),
    ...(memberId.value && { assigneeId: memberId.value }),
    ...(projectId.value !== 'all' && { projectId: projectId.value }),
  })
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('projects.nav.tasks') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">
          {{ $t('projects.board.subtitle', { ahead: AHEAD_DAYS, done: DONE_DAYS }) }}
        </p>
      </div>
      <Button @click="create()"><Plus />{{ $t('projects.form.new') }}</Button>
    </div>
    <div class="flex flex-wrap items-center gap-3">
      <KanbanToolbar v-model:search="search" v-model:assignee="memberId" :people="store.members" />
      <Select v-model="projectId">
        <SelectTrigger
          class="bg-card w-full sm:ml-auto sm:w-64"
          :aria-label="$t('projects.project')"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{{ $t('projects.board.allProjects') }}</SelectItem>
          <SelectItem v-for="project in activeProjects" :key="project.id" :value="project.id">
            {{ project.name }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
    <KanbanBoard :announcement="announcement">
      <KanbanColumn
        v-for="column in columns"
        :key="column.id"
        v-model:dragging-id="draggingId"
        :column="column"
        :cards="column.cards"
        :hint="column.hint"
        @move="move"
      >
        <template #card="{ card, isFirst, isLast, shift }">
          <TaskCard
            :task="card"
            :is-first="isFirst"
            :is-last="isLast"
            @edit="editor.edit(card)"
            @remove="editor.remove(card)"
            @shift="shift"
            @send="move(card.id, $event, null)"
          />
        </template>
        <template v-if="column.id !== 'done'" #footer>
          <Button
            variant="ghost"
            size="sm"
            class="text-muted-foreground w-full justify-start"
            @click="create(column.id)"
          >
            <Plus />{{ $t('projects.board.add') }}
          </Button>
        </template>
      </KanbanColumn>
    </KanbanBoard>
    <TaskSheet :editor="editor" />
  </div>
</template>
