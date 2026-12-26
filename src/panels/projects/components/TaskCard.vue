<script setup lang="ts">
import { Flag, ListChecks, Trash2 } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import { chartColorClass } from '@/lib/chart-colors'
import { phaseColor } from '../projects'
import { useProjectsStore } from '../store'
import { TASK_STATUSES, statusDotClass, type Task, type TaskStatus } from '../tasks'
import DueDate from './DueDate.vue'
import MemberBadge from './MemberBadge.vue'

const props = defineProps<{ task: Task; isFirst: boolean; isLast: boolean }>()
const emit = defineEmits<{
  edit: []
  remove: []
  shift: [direction: 'up' | 'down']
  send: [status: TaskStatus]
}>()

const { t } = useI18n()
const store = useProjectsStore()
const targets = computed(() =>
  TASK_STATUSES.filter((status) => status !== props.task.status).map((id) => ({
    id,
    label: t(`projects.taskStatus.${id}`),
    dotClass: statusDotClass[id],
  })),
)
const doneItems = computed(() => props.task.checklist.filter(({ done }) => done).length)
</script>

<template>
  <article class="bg-card rounded-lg border p-3 shadow-xs">
    <div class="flex items-start gap-2">
      <button
        type="button"
        class="group focus-visible:ring-ring/50 min-w-0 flex-1 rounded-sm text-left outline-none focus-visible:ring-3"
        @click="emit('edit')"
      >
        <span class="block text-sm font-semibold wrap-anywhere group-hover:underline">
          {{ task.title }}
        </span>
        <span class="text-muted-foreground mt-0.5 flex items-center gap-1.5 text-xs">
          <span
            class="size-2 shrink-0 rounded-full"
            :class="chartColorClass[phaseColor[task.phase]].dot"
            :data-tip="$t(`projects.phase.${task.phase}`)"
          />
          <span class="truncate">{{ store.findProject(task.projectId)?.name }}</span>
        </span>
      </button>
      <KanbanCardMenu
        :title="task.title"
        :targets="targets"
        :is-first="isFirst"
        :is-last="isLast"
        @shift="emit('shift', $event)"
        @send="emit('send', $event)"
      >
        <DropdownMenuItem variant="destructive" @select="emit('remove')">
          <Trash2 />{{ $t('common.delete') }}
        </DropdownMenuItem>
      </KanbanCardMenu>
    </div>
    <div class="mt-3 flex items-center gap-3">
      <DueDate :task="task" />
      <span
        v-if="task.checklist.length"
        class="text-muted-foreground flex items-center gap-1 text-xs tabular-nums"
      >
        <ListChecks class="size-3.5" aria-hidden="true" />
        {{ doneItems }}/{{ task.checklist.length }}
        <span class="sr-only">{{ $t('projects.form.checklist') }}</span>
      </span>
      <span class="text-muted-foreground text-xs whitespace-nowrap tabular-nums">
        {{ $t('projects.hours', { count: formatNumber(task.hours) }) }}
      </span>
      <span class="ml-auto flex items-center gap-2">
        <span
          v-if="task.priority === 'high'"
          class="text-destructive"
          :data-tip="$t('projects.task.highPriority')"
        >
          <Flag class="size-3.5" aria-hidden="true" />
          <span class="sr-only">{{ $t('projects.task.highPriority') }}</span>
        </span>
        <MemberBadge :name="store.memberName(task.assigneeId)" />
      </span>
    </div>
  </article>
</template>
