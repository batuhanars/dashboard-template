<script setup lang="ts">
import type { CalendarEvent, PositionedEvent } from '@/lib/calendar'
import { fromDateKey, layoutDay, toTime } from '@/lib/calendar'
import CalendarEventChip from './CalendarEventChip.vue'
import { useEventDrag } from './useEventDrag'

const props = defineProps<{ days: string[]; today: string }>()
const emit = defineEmits<{
  create: [date: string, startMinute: number]
  edit: [event: CalendarEvent]
  move: [id: string, date: string, startMinute: number]
  openDay: [date: string]
}>()

const HOUR_HEIGHT = 52
const SNAP_MINUTES = 30
const FIRST_VISIBLE_HOUR = 8

const { locale } = useI18n()
const store = useCalendarStore()
const { dragging, endDrag } = useEventDrag()
const scroller = useTemplateRef<HTMLElement>('scroller')
const overDate = ref<string | null>(null)

const columns = computed(() => {
  const weekday = new Intl.DateTimeFormat(locale.value, { weekday: 'short' })
  const full = new Intl.DateTimeFormat(locale.value, { dateStyle: 'full' })
  return props.days.map((date) => ({
    date,
    weekday: weekday.format(fromDateKey(date)),
    label: full.format(fromDateKey(date)),
    number: Number(date.slice(-2)),
    blocks: layoutDay(store.eventsByDay[date] ?? []),
  }))
})
const gridStyle = computed(() => ({
  gridTemplateColumns: `3.5rem repeat(${props.days.length}, minmax(0, 1fr))`,
}))
const nowTop = computed(
  () => ((store.now.getHours() * 60 + store.now.getMinutes()) / 60) * HOUR_HEIGHT,
)

function blockStyle(block: PositionedEvent) {
  const width = 100 / block.columnCount
  return {
    top: `${(block.startMinute / 60) * HOUR_HEIGHT}px`,
    height: `${((block.endMinute - block.startMinute) / 60) * HOUR_HEIGHT - 2}px`,
    left: `calc(${block.column * width}% + 2px)`,
    width: `calc(${width}% - 4px)`,
  }
}

function minuteAt(event: MouseEvent, offsetY = 0): number {
  const top = (event.currentTarget as HTMLElement).getBoundingClientRect().top
  const minutes = ((event.clientY - offsetY - top) / HOUR_HEIGHT) * 60
  return minutes / SNAP_MINUTES
}

function createAt(event: MouseEvent, date: string) {
  emit('create', date, Math.floor(minuteAt(event)) * SNAP_MINUTES)
}

function drop(event: DragEvent, date: string) {
  const drag = dragging.value
  if (drag) emit('move', drag.id, date, Math.round(minuteAt(event, drag.offsetY)) * SNAP_MINUTES)
  overDate.value = null
  endDrag()
}

onMounted(() => scroller.value?.scrollTo({ top: FIRST_VISIBLE_HOUR * HOUR_HEIGHT - 8 }))
</script>

<template>
  <div ref="scroller" class="relative h-[42rem] overflow-y-auto">
    <div class="bg-card sticky top-0 z-20 grid border-b" :style="gridStyle">
      <span />
      <button
        v-for="column in columns"
        :key="column.date"
        type="button"
        class="hover:bg-muted/50 flex flex-col items-center gap-0.5 border-l py-2"
        :aria-label="column.label"
        :aria-current="column.date === today ? 'date' : undefined"
        @click="emit('openDay', column.date)"
      >
        <span class="text-muted-foreground text-xs">{{ column.weekday }}</span>
        <span
          class="flex size-7 items-center justify-center rounded-full text-sm font-semibold"
          :class="column.date === today && 'bg-primary text-primary-foreground'"
        >
          {{ column.number }}
        </span>
      </button>
    </div>
    <div class="grid" :style="gridStyle">
      <div aria-hidden="true">
        <div
          v-for="hour in 24"
          :key="hour"
          class="text-muted-foreground relative text-right text-[11px] tabular-nums"
          :style="{ height: `${HOUR_HEIGHT}px` }"
        >
          <span v-if="hour > 1" class="absolute -top-2 right-2">{{ toTime((hour - 1) * 60) }}</span>
        </div>
      </div>
      <div
        v-for="column in columns"
        :key="column.date"
        class="relative cursor-pointer border-l"
        :class="overDate === column.date && 'bg-primary/5'"
        @click="createAt($event, column.date)"
        @dragover.prevent="overDate = column.date"
        @drop.prevent="drop($event, column.date)"
      >
        <div
          v-for="hour in 24"
          :key="hour"
          class="border-border/60"
          :class="hour < 24 && 'border-b'"
          :style="{ height: `${HOUR_HEIGHT}px` }"
        />
        <div
          v-for="block in column.blocks"
          :key="block.event.id"
          class="bg-card absolute rounded-md"
          :style="blockStyle(block)"
        >
          <CalendarEventChip block :event="block.event" @select="emit('edit', $event)" />
        </div>
        <div
          v-if="column.date === today"
          class="border-destructive pointer-events-none absolute inset-x-0 z-10 border-t"
          :style="{ top: `${nowTop}px` }"
        >
          <span class="bg-destructive absolute -top-1 -left-1 size-2 rounded-full" />
        </div>
      </div>
    </div>
  </div>
</template>
