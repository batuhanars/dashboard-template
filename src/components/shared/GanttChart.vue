<script setup lang="ts" generic="B extends GanttBar">
import type { GanttBar, GanttRow } from '@/composables/useGantt'
import { chartColorClass, type ChartColor } from '@/lib/chart-colors'
import { formatDayMonth } from '@/lib/format'

/** Zaman çizelgesi (Gantt): her satır bir iş, çubuklar aşamaları. Dolu kısım biten işi gösterir. */
const props = defineProps<{
  rows: readonly GanttRow<B>[]
  /** YYYY-MM-DD; kırmızı çizginin yeri */
  today: string
  legend?: readonly { label: string; color: ChartColor }[]
  /** Lejantın yanındaki kısa açıklama */
  hint?: string
}>()
defineEmits<{ select: [row: GanttRow<B>, bar: B] }>()

const { months, placeOf, todayLeft, minWidth } = useGantt(
  () => props.rows,
  () => props.today,
)

// Açılışta bugün görünür
const scroller = useTemplateRef<HTMLElement>('scroller')
onMounted(() => {
  const box = scroller.value
  const line = box?.querySelector<HTMLElement>('[data-today]')
  if (box && line) box.scrollLeft = line.offsetLeft - box.clientWidth / 3
})

const barLabel = ({ label, start, end }: GanttBar) =>
  `${label}: ${formatDayMonth(start)} – ${formatDayMonth(end)}`
</script>

<template>
  <div>
    <div ref="scroller" class="overflow-x-auto">
      <div
        class="grid w-max min-w-full grid-cols-[8.5rem_minmax(0,1fr)] sm:grid-cols-[15rem_minmax(0,1fr)]"
      >
        <div class="bg-card sticky left-0 z-20 border-r">
          <div class="h-9 border-b" />
          <div
            v-for="row in rows"
            :key="row.id"
            class="flex h-14 flex-col justify-center border-b px-4 text-sm"
          >
            <RouterLink v-if="row.to" :to="row.to" class="truncate font-medium hover:underline">
              {{ row.name }}
            </RouterLink>
            <span v-else class="truncate font-medium">{{ row.name }}</span>
            <span v-if="row.hint" class="text-muted-foreground truncate text-xs">
              {{ row.hint }}
            </span>
          </div>
        </div>
        <div class="relative" :style="{ minWidth }">
          <div class="relative h-9 border-b">
            <span
              v-for="month in months"
              :key="month.key"
              class="text-muted-foreground absolute inset-y-0 flex items-center overflow-hidden border-l px-2 text-xs font-medium"
              :style="month.style"
            >
              {{ month.label }}
            </span>
          </div>
          <div class="pointer-events-none absolute inset-x-0 top-9 bottom-0" aria-hidden="true">
            <span
              v-for="month in months"
              :key="month.key"
              class="border-border/60 absolute inset-y-0 border-l"
              :style="{ left: month.style.left }"
            />
          </div>
          <ul
            v-for="row in rows"
            :key="row.id"
            class="relative h-14 border-b"
            :aria-label="row.name"
          >
            <li
              v-for="bar in row.bars"
              :key="bar.id"
              class="absolute inset-y-3 px-px"
              :style="placeOf(bar)"
            >
              <button
                type="button"
                class="focus-visible:ring-ring/60 hover:ring-foreground/20 relative flex size-full items-center overflow-hidden rounded-md outline-none hover:ring-2 focus-visible:ring-3"
                :class="chartColorClass[bar.color].soft"
                :data-tip="barLabel(bar)"
                :aria-label="`${row.name}, ${barLabel(bar)}`"
                @click="$emit('select', row, bar)"
              >
                <span
                  class="absolute inset-y-0 left-0 transition-[width] duration-300"
                  :class="chartColorClass[bar.color].fill"
                  :style="{ width: `${bar.progress}%` }"
                />
                <span class="relative truncate px-2 text-xs font-medium">{{ bar.label }}</span>
              </button>
            </li>
          </ul>
          <span
            data-today
            class="bg-destructive pointer-events-none absolute top-9 bottom-0 z-10 w-px"
            :style="{ left: `${todayLeft}%` }"
          >
            <span
              class="bg-destructive absolute -top-5 left-0 -translate-x-1/2 rounded-sm px-1.5 py-0.5 text-[0.625rem] font-semibold whitespace-nowrap text-white"
            >
              {{ $t('common.today') }}
            </span>
          </span>
        </div>
      </div>
    </div>
    <ul
      v-if="legend || hint"
      class="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1.5 px-5 py-3 text-xs"
    >
      <li v-for="item in legend" :key="item.label" class="flex items-center gap-1.5">
        <span class="size-2 rounded-full" :class="chartColorClass[item.color].dot" />
        {{ item.label }}
      </li>
      <li v-if="hint" class="sm:ml-auto">{{ hint }}</li>
    </ul>
  </div>
</template>
