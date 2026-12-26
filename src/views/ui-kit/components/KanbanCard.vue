<script setup lang="ts">
import dayjs from 'dayjs'
import { ArrowDown, ArrowUp, CalendarDays, Ellipsis, ListChecks, Trash2 } from 'lucide-vue-next'
import { KANBAN_COLUMNS, labelDotClass, priorityTone } from '@/lib/kanban'
import type { KanbanCard, KanbanColumnId } from '@/lib/kanban'
import { formatDayMonth, initials } from '@/lib/format'

const props = defineProps<{
  card: KanbanCard
  title: string
  isFirst: boolean
  isLast: boolean
}>()
const emit = defineEmits<{
  shift: [direction: 'up' | 'down']
  send: [column: KanbanColumnId]
  remove: []
}>()

const otherColumns = computed(() => KANBAN_COLUMNS.filter(({ id }) => id !== props.card.column))
const isOverdue = computed(
  () =>
    props.card.column !== 'done' &&
    Boolean(props.card.due) &&
    dayjs(props.card.due).isBefore(dayjs(), 'day'),
)
</script>

<template>
  <article class="bg-card rounded-lg border p-3 shadow-xs">
    <div class="flex items-start gap-2">
      <h3 class="min-w-0 flex-1 text-sm font-medium wrap-anywhere">{{ title }}</h3>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button
            variant="ghost"
            size="icon-sm"
            class="text-muted-foreground -mt-1.5 -mr-1.5"
            :aria-label="$t('uiKit.kanban.menu', { title })"
          >
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>{{ $t('uiKit.kanban.moveTo') }}</DropdownMenuLabel>
          <DropdownMenuItem
            v-for="column in otherColumns"
            :key="column.id"
            @select="emit('send', column.id)"
          >
            <span class="mx-1 size-2 rounded-full" :class="column.dotClass" />
            {{ $t(`uiKit.kanban.column.${column.id}`) }}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem :disabled="isFirst" @select="emit('shift', 'up')">
            <ArrowUp />
            {{ $t('uiKit.kanban.up') }}
          </DropdownMenuItem>
          <DropdownMenuItem :disabled="isLast" @select="emit('shift', 'down')">
            <ArrowDown />
            {{ $t('uiKit.kanban.down') }}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" @select="emit('remove')">
            <Trash2 />
            {{ $t('common.delete') }}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>

    <div v-if="card.label || card.priority" class="mt-2 flex flex-wrap items-center gap-2">
      <StatusBadge v-if="card.priority" :tone="priorityTone[card.priority]" :dot="false">
        {{ $t(`uiKit.kanban.priority.${card.priority}`) }}
      </StatusBadge>
      <span
        v-if="card.label"
        class="text-muted-foreground inline-flex items-center gap-1.5 text-xs"
      >
        <span class="size-2 rounded-full" :class="labelDotClass[card.label]" />
        {{ $t(`uiKit.kanban.label.${card.label}`) }}
      </span>
    </div>

    <div
      v-if="card.due || card.checklist || card.assignee"
      class="text-muted-foreground mt-3 flex items-center gap-3 text-xs tabular-nums"
    >
      <span
        v-if="card.due"
        class="flex items-center gap-1"
        :class="isOverdue && 'text-destructive font-medium'"
      >
        <CalendarDays class="size-3.5" aria-hidden="true" />
        {{ formatDayMonth(card.due) }}
        <span v-if="isOverdue" class="sr-only">{{ $t('uiKit.kanban.overdue') }}</span>
      </span>
      <span v-if="card.checklist" class="flex items-center gap-1">
        <ListChecks class="size-3.5" aria-hidden="true" />
        {{ card.checklist.done }}/{{ card.checklist.total }}
        <span class="sr-only">{{ $t('uiKit.kanban.checklist') }}</span>
      </span>
      <span
        v-if="card.assignee"
        class="bg-primary/10 text-primary ml-auto flex size-6 items-center justify-center rounded-full text-[0.625rem] font-semibold"
        :title="card.assignee"
      >
        <span aria-hidden="true">{{ initials(card.assignee) }}</span>
        <span class="sr-only">{{ card.assignee }}</span>
      </span>
    </div>
  </article>
</template>
