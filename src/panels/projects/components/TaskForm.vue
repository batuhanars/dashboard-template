<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
import { PHASES } from '../projects'
import { useProjectsStore } from '../store'
import { PRIORITIES, TASK_STATUSES, type TaskDraft } from '../tasks'
import TaskChecklist from './TaskChecklist.vue'
import { useTaskForm } from './useTaskForm'

const props = defineProps<{ initial: Partial<TaskDraft>; isNew: boolean }>()
const emit = defineEmits<{ save: [draft: TaskDraft]; remove: []; cancel: [] }>()

const { t } = useI18n()
const store = useProjectsStore()
const form = useTaskForm(props.initial, (draft) => emit('save', draft))
const { projectId, phase, assigneeId, priority, status, due, newItem, checklist, errors } = form

const projectItems = computed(() =>
  form.openProjects.value.map(({ id, name }) => ({ value: id, label: name })),
)
const phaseItems = computed(() =>
  PHASES.map((value) => ({ value, label: t(`projects.phase.${value}`) })),
)
const memberItems = computed(() =>
  store.members.map(({ id, name }) => ({ value: id, label: name })),
)
const priorityItems = computed(() =>
  PRIORITIES.map((value) => ({ value, label: t(`projects.priority.${value}`) })),
)
const statusItems = computed(() =>
  TASK_STATUSES.map((value) => ({ value, label: t(`projects.taskStatus.${value}`) })),
)
</script>

<template>
  <form class="flex min-h-0 flex-1 flex-col" novalidate @submit="form.submit">
    <div class="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-4">
      <FormField name="title" :label="$t('projects.form.title')" />
      <ChoiceSelect
        id="task-project"
        v-model="projectId"
        :label="$t('projects.project')"
        :items="projectItems"
      />
      <div class="grid grid-cols-2 items-start gap-3">
        <ChoiceSelect
          id="task-phase"
          v-model="phase"
          :label="$t('projects.form.phase')"
          :items="phaseItems"
        />
        <ChoiceSelect
          id="task-status"
          v-model="status"
          :label="$t('projects.form.status')"
          :items="statusItems"
        />
        <ChoiceSelect
          id="task-assignee"
          v-model="assigneeId"
          :label="$t('projects.form.assignee')"
          :items="memberItems"
        />
        <ChoiceSelect
          id="task-priority"
          v-model="priority"
          :label="$t('projects.form.priority')"
          :items="priorityItems"
        />
        <div class="space-y-1.5">
          <Label for="task-due">{{ $t('projects.form.due') }}</Label>
          <DatePicker id="task-due" v-model="due" class="w-full" :invalid="!!errors.due" />
          <p v-if="errors.due" class="text-destructive text-xs">{{ errors.due }}</p>
        </div>
        <FormField name="hours" inputmode="decimal" :label="$t('projects.form.hours')" />
      </div>
      <TaskChecklist
        v-model:text="newItem"
        :items="checklist"
        @add="form.addItem"
        @toggle="form.toggleItem"
        @remove="form.removeItem"
      />
    </div>
    <div class="flex justify-end gap-2 border-t p-4">
      <Button
        v-if="!isNew"
        type="button"
        variant="ghost"
        class="text-destructive hover:text-destructive mr-auto"
        @click="emit('remove')"
      >
        <Trash2 />{{ $t('common.delete') }}
      </Button>
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('common.save') }}</Button>
    </div>
  </form>
</template>
