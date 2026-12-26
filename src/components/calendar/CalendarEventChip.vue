<script setup lang="ts">
import type { CalendarItem } from '@/lib/calendar'
import { toMinutes } from '@/lib/calendar'
import { toneBorderClass, toneClass } from '@/lib/tones'

const props = defineProps<{ item: CalendarItem; block?: boolean }>()
const emit = defineEmits<{ select: [] }>()

/** Bundan kısa bloklara iki satır sığmaz; başlık ve saat yan yana yazılır. */
const TWO_LINE_MINUTES = 45

const { dragging, startDrag, endDrag } = useEventDrag()

const draggable = computed(() => !props.item.locked)
const twoLines = computed(
  () => toMinutes(props.item.end) - toMinutes(props.item.start) >= TWO_LINE_MINUTES,
)
const hours = computed(() => `${props.item.start}–${props.item.end}`)
const label = computed(() =>
  [props.item.title, props.item.kind, props.item.detail, hours.value].filter(Boolean).join(', '),
)
</script>

<template>
  <button
    type="button"
    :draggable="draggable"
    class="focus-visible:ring-ring flex w-full min-w-0 overflow-hidden rounded-md text-left text-xs outline-none focus-visible:ring-2"
    :class="[
      toneClass[item.tone],
      block
        ? [
            'h-full border-l-2 px-2',
            twoLines ? 'flex-col py-1' : 'items-center gap-1.5',
            toneBorderClass[item.tone],
          ]
        : 'items-center gap-1.5 px-1.5 py-1',
      dragging?.id === item.id && 'opacity-40',
    ]"
    :data-tip="label"
    :aria-label="label"
    @click.stop="emit('select')"
    @dragstart="startDrag($event, item.id)"
    @dragend="endDrag"
  >
    <component :is="item.icon" v-if="!block" class="size-3 shrink-0" />
    <span
      class="truncate font-medium"
      :class="block && twoLines ? 'w-full shrink-0' : !block && 'flex-1'"
      >{{ item.title }}</span
    >
    <span
      class="tabular-nums"
      :class="block ? 'max-w-full truncate' : 'hidden shrink-0 2xl:inline'"
    >
      {{ block && twoLines ? hours : item.start
      }}<template v-if="block && item.detail"> · {{ item.detail }}</template>
    </span>
  </button>
</template>
