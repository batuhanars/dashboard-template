<script setup lang="ts">
import type { CalendarEvent } from '@/lib/calendar'
import { toMinutes } from '@/lib/calendar'
import { toneClass } from '@/lib/tones'
import { categoryMeta } from './calendarCategories'
import { useEventDrag } from './useEventDrag'

const props = defineProps<{ event: CalendarEvent; block?: boolean }>()
const emit = defineEmits<{ select: [event: CalendarEvent] }>()

/** Bundan kısa bloklara iki satır sığmaz; başlık ve saat yan yana yazılır. */
const TWO_LINE_MINUTES = 45

const { t } = useI18n()
const store = useCalendarStore()
const { dragging, startDrag, endDrag } = useEventDrag()

const meta = computed(() => categoryMeta[props.event.category])
const title = computed(() => store.titleOf(props.event))
const twoLines = computed(
  () => toMinutes(props.event.end) - toMinutes(props.event.start) >= TWO_LINE_MINUTES,
)
const label = computed(
  () =>
    `${title.value}, ${t(`uiKit.calendar.category.${props.event.category}`)}, ${props.event.start}–${props.event.end}`,
)
</script>

<template>
  <button
    type="button"
    draggable="true"
    class="focus-visible:ring-ring flex w-full min-w-0 overflow-hidden rounded-md text-left text-xs outline-none focus-visible:ring-2"
    :class="[
      toneClass[meta.tone],
      block
        ? [
            'h-full border-l-2 px-2',
            twoLines ? 'flex-col py-1' : 'items-center gap-1.5',
            meta.border,
          ]
        : 'items-center gap-1.5 px-1.5 py-1',
      dragging?.id === event.id && 'opacity-40',
    ]"
    :title="label"
    :aria-label="label"
    @click.stop="emit('select', event)"
    @dragstart="startDrag($event, event)"
    @dragend="endDrag"
  >
    <component :is="meta.icon" v-if="!block" class="size-3 shrink-0" />
    <span
      class="truncate font-medium"
      :class="block && twoLines ? 'w-full shrink-0' : !block && 'flex-1'"
      >{{ title }}</span
    >
    <span class="tabular-nums" :class="block ? 'truncate' : 'hidden shrink-0 2xl:inline'">
      {{ block && twoLines ? `${event.start}–${event.end}` : event.start }}
    </span>
  </button>
</template>
