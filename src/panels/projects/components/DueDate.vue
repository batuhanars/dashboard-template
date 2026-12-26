<script setup lang="ts">
import { CalendarDays } from 'lucide-vue-next'
import { formatDayMonth } from '@/lib/format'
import { useProjectsStore } from '../store'
import { isOverdue, type Task } from '../tasks'

const props = defineProps<{ task: Task }>()
const store = useProjectsStore()
const isLate = computed(() => isOverdue(props.task, store.today))
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center gap-1 text-xs tabular-nums"
    :class="isLate ? 'text-destructive font-medium' : 'text-muted-foreground'"
  >
    <CalendarDays class="size-3.5" aria-hidden="true" />
    {{ formatDayMonth(task.due) }}
    <span v-if="isLate" class="sr-only">{{ $t('projects.task.overdue') }}</span>
  </span>
</template>
