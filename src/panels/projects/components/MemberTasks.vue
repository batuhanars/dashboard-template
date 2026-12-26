<script setup lang="ts">
import { ArrowRightLeft, CircleCheckBig } from 'lucide-vue-next'
import { formatDayMonth, formatNumber } from '@/lib/format'
import { useProjectsStore } from '../store'
import { totalHours, type Task } from '../tasks'
import DueDate from './DueDate.vue'
import { useUndoable } from './useUndoable'
import { CAPACITY, type WorkloadRow } from './useWorkload'

/** Seçilen kişinin açık işleri; her biri başkasına devredilebilir. */
const props = defineProps<{
  member: WorkloadRow
  tasks: readonly Task[]
  week: string | null
  team: readonly WorkloadRow[]
}>()
defineEmits<{ edit: [task: Task] }>()

const { t } = useI18n()
const store = useProjectsStore()
const run = useUndoable()

/** Aynı işi yapanlar önde, bu haftası boş olan daha önde */
const candidates = computed(() =>
  props.team
    .filter(({ id }) => id !== props.member.id)
    .map((item) => ({ ...item, free: CAPACITY - (item.cells[0]?.hours ?? 0) }))
    .sort(
      (a, b) =>
        Number(b.role === props.member.role) - Number(a.role === props.member.role) ||
        b.free - a.free,
    ),
)
const handOver = (task: Task, id: string, name: string) =>
  run(t('projects.toast.handedOver', { title: task.title, name }), () =>
    store.assignTask(task.id, id),
  )
</script>

<template>
  <PanelCard
    :title="member.name"
    :subtitle="
      $t(week ? 'projects.team.weekTasks' : 'projects.team.allTasks', {
        week: week ? formatDayMonth(week) : '',
        count: tasks.length,
        hours: formatNumber(totalHours(tasks)),
      })
    "
    flush
  >
    <ul
      v-if="tasks.length"
      class="divide-border/60 max-h-[34rem] divide-y overflow-y-auto border-t"
    >
      <li v-for="task in tasks" :key="task.id" class="flex items-center gap-3 py-2.5 pr-3 pl-5">
        <div class="min-w-0 flex-1">
          <button
            type="button"
            class="focus-visible:ring-ring/50 block max-w-full truncate rounded-sm text-sm font-medium outline-none hover:underline focus-visible:ring-3"
            @click="$emit('edit', task)"
          >
            {{ task.title }}
          </button>
          <p class="text-muted-foreground truncate text-xs">
            {{ store.findProject(task.projectId)?.name }}
          </p>
          <p class="mt-0.5 flex items-center gap-3">
            <DueDate :task="task" />
            <span class="text-muted-foreground text-xs tabular-nums">
              {{ $t('projects.hours', { count: formatNumber(task.hours) }) }}
            </span>
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button
              variant="ghost"
              size="icon-sm"
              :aria-label="$t('projects.team.handOver', { title: task.title })"
            >
              <ArrowRightLeft />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{{ $t('projects.team.handOverTo') }}</DropdownMenuLabel>
            <DropdownMenuItem
              v-for="person in candidates"
              :key="person.id"
              @select="handOver(task, person.id, person.name)"
            >
              <span class="min-w-0 flex-1">
                {{ person.name }}
                <span class="text-muted-foreground block text-xs">
                  {{ $t(`projects.role.${person.role}`) }}
                </span>
              </span>
              <span
                class="ml-4 text-xs tabular-nums"
                :class="person.free > 0 ? 'text-success' : 'text-destructive'"
              >
                {{
                  $t(person.free >= 0 ? 'projects.team.freeHours' : 'projects.team.overHours', {
                    count: formatNumber(Math.abs(person.free)),
                  })
                }}
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </li>
    </ul>
    <EmptyState v-else :icon="CircleCheckBig" :title="$t('projects.team.noTasks')" />
  </PanelCard>
</template>
