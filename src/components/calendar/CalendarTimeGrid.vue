<script setup lang="ts">
import type { CalendarItem, CalendarLane, ItemsByDay, PositionedItem } from '@/lib/calendar'
import { fromDateKey, layoutDay, toTime } from '@/lib/calendar'

/** Saat ızgarası: sütunlar günlerdir; `lanes` verilirse tek gün kişi, oda gibi şeritlere bölünür. */
const props = withDefaults(
  defineProps<{
    days: string[]
    today: string
    now: Date
    itemsByDay: ItemsByDay
    lanes?: CalendarLane[]
    /** Izgaranın ilk ve son saati. */
    fromHour?: number
    toHour?: number
    hourHeight?: number
    /** Kapalı sütun taranır; kayıt oluşturulamaz ve bırakılamaz. */
    isClosed?: (date: string, lane?: string) => boolean
  }>(),
  { lanes: undefined, fromHour: 0, toHour: 24, hourHeight: 52, isClosed: undefined },
)
const emit = defineEmits<{
  create: [date: string, startMinute: number, lane?: string]
  edit: [id: string]
  move: [id: string, date: string, startMinute: number, lane?: string]
  openDay: [date: string]
}>()

interface Column {
  key: string
  date: string
  lane?: CalendarLane
  closed: boolean
  blocks: PositionedItem<CalendarItem>[]
}

const SNAP_MINUTES = 30
/** Bütün gün çiziliyorsa ızgara mesai başında açılır. */
const FIRST_VISIBLE_HOUR = 8

const { locale } = useI18n()
const { dragging, endDrag } = useEventDrag()
const scroller = useTemplateRef<HTMLElement>('scroller')
const overKey = ref<string | null>(null)

const columns = computed<Column[]>(() => {
  const [day = ''] = props.days
  const itemsOf = (date: string) => props.itemsByDay[date] ?? []
  if (props.lanes)
    return props.lanes.map((lane) => ({
      key: lane.id,
      date: day,
      lane,
      closed: props.isClosed?.(day, lane.id) ?? false,
      blocks: layoutDay(itemsOf(day).filter((item) => item.lane === lane.id)),
    }))
  return props.days.map((date) => ({
    key: date,
    date,
    closed: props.isClosed?.(date) ?? false,
    blocks: layoutDay(itemsOf(date)),
  }))
})
const weekday = computed(() => new Intl.DateTimeFormat(locale.value, { weekday: 'short' }))
const fullDate = computed(() => new Intl.DateTimeFormat(locale.value, { dateStyle: 'full' }))

const hours = computed(() =>
  Array.from({ length: props.toHour - props.fromHour }, (_, i) => props.fromHour + i),
)
const gridStyle = computed(() => ({
  gridTemplateColumns: `3.5rem repeat(${columns.value.length}, minmax(0, 1fr))`,
}))
const topOf = (minute: number) => (minute / 60 - props.fromHour) * props.hourHeight

const nowMinute = computed(() => props.now.getHours() * 60 + props.now.getMinutes())
const showsNow = computed(
  () => nowMinute.value >= props.fromHour * 60 && nowMinute.value < props.toHour * 60,
)

function blockStyle(block: PositionedItem<CalendarItem>) {
  const width = 100 / block.columnCount
  return {
    top: `${topOf(block.startMinute)}px`,
    height: `${((block.endMinute - block.startMinute) / 60) * props.hourHeight - 2}px`,
    left: `calc(${block.column * width}% + 2px)`,
    width: `calc(${width}% - 4px)`,
  }
}

/** İmlecin gösterdiği yarım saatlik dilimin sırası, gece yarısından itibaren. */
function slotAt(event: MouseEvent, offsetY = 0): number {
  const top = (event.currentTarget as HTMLElement).getBoundingClientRect().top
  const minutes = ((event.clientY - offsetY - top) / props.hourHeight + props.fromHour) * 60
  return minutes / SNAP_MINUTES
}

function createAt(event: MouseEvent, { date, lane, closed }: Column) {
  if (!closed) emit('create', date, Math.floor(slotAt(event)) * SNAP_MINUTES, lane?.id)
}

function dragOver(event: DragEvent, { key, closed }: Column) {
  if (closed) return
  event.preventDefault()
  overKey.value = key
}

function drop(event: DragEvent, { date, lane, closed }: Column) {
  const drag = dragging.value
  if (drag && !closed) {
    const minute = Math.round(slotAt(event, drag.offsetY)) * SNAP_MINUTES
    emit('move', drag.id, date, Math.max(minute, props.fromHour * 60), lane?.id)
  }
  overKey.value = null
  endDrag()
}

// Sürükleme ızgaranın dışında biterse vurgu kalmasın
watch(dragging, (drag) => {
  if (!drag) overKey.value = null
})

onMounted(() => scroller.value?.scrollTo({ top: topOf(FIRST_VISIBLE_HOUR * 60) - 8 }))
</script>

<template>
  <div ref="scroller" class="relative max-h-[42rem] overflow-y-auto">
    <div class="bg-card sticky top-0 z-20 grid border-b" :style="gridStyle">
      <span />
      <template v-for="column in columns" :key="column.key">
        <div v-if="column.lane" class="min-w-0 border-l px-2 py-2.5 text-center">
          <p class="truncate text-sm font-semibold">{{ column.lane.name }}</p>
          <p class="text-muted-foreground truncate text-xs">{{ column.lane.hint }}</p>
        </div>
        <button
          v-else
          type="button"
          class="hover:bg-muted/50 flex flex-col items-center gap-0.5 border-l py-2"
          :aria-label="fullDate.format(fromDateKey(column.date))"
          :aria-current="column.date === today ? 'date' : undefined"
          @click="emit('openDay', column.date)"
        >
          <span class="text-muted-foreground text-xs">
            {{ weekday.format(fromDateKey(column.date)) }}
          </span>
          <span
            class="flex size-7 items-center justify-center rounded-full text-sm font-semibold"
            :class="column.date === today && 'bg-primary text-primary-foreground'"
          >
            {{ Number(column.date.slice(-2)) }}
          </span>
        </button>
      </template>
    </div>
    <div class="grid" :style="gridStyle">
      <div aria-hidden="true">
        <div
          v-for="(hour, i) in hours"
          :key="hour"
          class="text-muted-foreground relative text-right text-[11px] tabular-nums"
          :style="{ height: `${hourHeight}px` }"
        >
          <span v-if="i || hour" class="absolute right-2" :class="i ? '-top-2' : 'top-1'">
            {{ toTime(hour * 60) }}
          </span>
        </div>
      </div>
      <div
        v-for="column in columns"
        :key="column.key"
        class="relative border-l"
        :class="[
          column.closed ? 'bg-muted/60 cursor-not-allowed' : 'cursor-pointer',
          overKey === column.key && 'bg-primary/5',
        ]"
        @click="createAt($event, column)"
        @dragover="dragOver($event, column)"
        @drop.prevent="drop($event, column)"
      >
        <div
          v-for="(hour, i) in hours"
          :key="hour"
          class="border-border/60"
          :class="i < hours.length - 1 && 'border-b'"
          :style="{ height: `${hourHeight}px` }"
        />
        <div
          v-for="block in column.blocks"
          :key="block.item.id"
          class="bg-card absolute rounded-md"
          :style="blockStyle(block)"
        >
          <CalendarEventChip block :item="block.item" @select="emit('edit', block.item.id)" />
        </div>
        <div
          v-if="column.date === today && showsNow"
          class="border-destructive pointer-events-none absolute inset-x-0 z-10 border-t"
          :style="{ top: `${topOf(nowMinute)}px` }"
        >
          <span class="bg-destructive absolute -top-1 -left-1 size-2 rounded-full" />
        </div>
      </div>
    </div>
  </div>
</template>
