<script setup lang="ts">
import type { CalendarEvent } from '@/lib/calendar'
import { toneClass } from '@/lib/tones'
import { categoryMeta } from './calendarCategories'

const props = defineProps<{ event: CalendarEvent; dateLabel?: string }>()
const emit = defineEmits<{ select: [event: CalendarEvent] }>()

const store = useCalendarStore()
const meta = computed(() => categoryMeta[props.event.category])
</script>

<template>
  <button
    type="button"
    class="hover:bg-muted/50 flex w-full items-center gap-3 px-5 py-2.5 text-left transition-colors"
    @click="emit('select', event)"
  >
    <span
      class="flex size-8 shrink-0 items-center justify-center rounded-lg"
      :class="toneClass[meta.tone]"
    >
      <component :is="meta.icon" class="size-4" />
    </span>
    <span class="min-w-0 flex-1">
      <span class="block truncate text-sm font-medium">{{ store.titleOf(event) }}</span>
      <span class="text-muted-foreground block text-xs tabular-nums">
        <template v-if="dateLabel">{{ dateLabel }} · </template>{{ event.start }}–{{ event.end }}
      </span>
    </span>
  </button>
</template>
