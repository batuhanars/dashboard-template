<script setup lang="ts">
import { ChevronDown, Plus } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import { chartColorClass } from '@/lib/chart-colors'
import { phaseColor, type Phase } from '../projects'
import { useProjectsStore } from '../store'
import { statusDotClass, type Task } from '../tasks'
import DueDate from './DueDate.vue'
import MemberBadge from './MemberBadge.vue'
import { useUndoable } from './useUndoable'

/** Bir aşamanın görevleri; bitmiş aşama kapalı gelir. */
const props = defineProps<{ phase: Phase; tasks: readonly Task[] }>()
defineEmits<{ edit: [task: Task]; add: [] }>()

const { t } = useI18n()
const store = useProjectsStore()
const run = useUndoable()
const listId = useId()

const doneCount = computed(() => props.tasks.filter(({ status }) => status === 'done').length)
const open = ref(doneCount.value < props.tasks.length && props.phase.start <= store.today)

const toggle = (task: Task) =>
  run(
    t(`projects.toast.${task.status === 'done' ? 'taskReopened' : 'taskDone'}`, {
      title: task.title,
    }),
    () => store.toggleTask(task.id),
  )
</script>

<template>
  <section class="border-t">
    <h3>
      <button
        type="button"
        class="hover:bg-muted/50 focus-visible:ring-ring/50 flex w-full items-center gap-2.5 px-5 py-3 text-left text-sm font-semibold outline-none focus-visible:ring-3 focus-visible:ring-inset"
        :aria-expanded="open"
        :aria-controls="listId"
        @click="open = !open"
      >
        <span class="size-2.5 rounded-full" :class="chartColorClass[phaseColor[phase.id]].dot" />
        {{ $t(`projects.phase.${phase.id}`) }}
        <span class="text-muted-foreground text-xs font-medium tabular-nums">
          {{ doneCount }}/{{ tasks.length }}
        </span>
        <ChevronDown
          class="text-muted-foreground ml-auto size-4 transition-transform duration-200"
          :class="open && 'rotate-180'"
          aria-hidden="true"
        />
      </button>
    </h3>
    <Collapse :id="listId" :open="open">
      <ul class="pb-2">
        <li
          v-for="task in tasks"
          :key="task.id"
          class="hover:bg-muted/40 flex items-center gap-3 px-5 py-2"
        >
          <Checkbox
            :model-value="task.status === 'done'"
            :aria-label="$t('projects.task.complete', { title: task.title })"
            @update:model-value="toggle(task)"
          />
          <button
            type="button"
            class="focus-visible:ring-ring/50 min-w-0 flex-1 truncate rounded-sm text-left text-sm outline-none hover:underline focus-visible:ring-3"
            :class="task.status === 'done' && 'text-muted-foreground line-through'"
            @click="$emit('edit', task)"
          >
            {{ task.title }}
          </button>
          <span
            v-if="task.status === 'doing' || task.status === 'review'"
            class="text-muted-foreground flex items-center gap-1.5 text-xs max-sm:hidden"
          >
            <span class="size-2 rounded-full" :class="statusDotClass[task.status]" />
            {{ $t(`projects.taskStatus.${task.status}`) }}
          </span>
          <span class="text-muted-foreground w-12 text-right text-xs tabular-nums max-sm:hidden">
            {{ $t('projects.hours', { count: formatNumber(task.hours) }) }}
          </span>
          <DueDate :task="task" class="w-18" />
          <MemberBadge :name="store.memberName(task.assigneeId)" />
        </li>
        <li class="px-3 pt-1">
          <Button variant="ghost" size="sm" class="text-muted-foreground" @click="$emit('add')">
            <Plus />{{ $t('projects.board.add') }}
          </Button>
        </li>
      </ul>
    </Collapse>
  </section>
</template>
