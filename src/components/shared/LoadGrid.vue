<script setup lang="ts">
import { formatNumber } from '@/lib/format'
import { toneClass, type Tone } from '@/lib/tones'

export interface LoadRow {
  id: string
  name: string
  hint?: string
  /** Sütunlarla aynı sırada */
  values: readonly number[]
}

/** Kapasiteye göre doluluk tablosu: kişi × hafta, oda × gün, araç × gün… */
const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    /** İlk sütunun başlığı */
    heading: string
    columns: readonly { id: string; label: string }[]
    rows: readonly LoadRow[]
    /** Bir hücrenin alabileceği en çok yük */
    capacity: number
    format?: (value: number) => string
    selectedRow?: string
    /** Boşsa satırın tamamı seçilidir. */
    selectedColumn?: string | null
  }>(),
  { subtitle: undefined, format: formatNumber, selectedRow: undefined, selectedColumn: null },
)
defineEmits<{ select: [rowId: string, columnId?: string] }>()

/** Kapasitenin bu oranından sonrası dolu sayılır. */
const BUSY_SHARE = 0.75
const LEGEND: { tone: Tone; key: string }[] = [
  { tone: 'success', key: 'free' },
  { tone: 'warning', key: 'busy' },
  { tone: 'danger', key: 'over' },
]

function toneOf(value: number): Tone {
  if (!value) return 'neutral'
  if (value > props.capacity) return 'danger'
  return value >= props.capacity * BUSY_SHARE ? 'warning' : 'success'
}
const isSelected = (rowId: string, columnId: string) =>
  rowId === props.selectedRow && columnId === props.selectedColumn
</script>

<template>
  <PanelCard :title="title" :subtitle="subtitle" flush>
    <div class="relative overflow-x-auto border-t">
      <table class="w-full min-w-[42rem] table-fixed text-sm">
        <thead>
          <tr class="text-muted-foreground text-xs">
            <th
              scope="col"
              class="bg-card sticky left-0 z-10 w-44 px-5 py-2.5 text-left font-medium"
            >
              {{ heading }}
            </th>
            <th
              v-for="column in columns"
              :key="column.id"
              scope="col"
              class="px-1 py-2.5 font-medium"
            >
              {{ column.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.id" class="border-t">
            <th scope="row" class="bg-card sticky left-0 z-10 px-5 py-2 text-left font-normal">
              <button
                type="button"
                class="focus-visible:ring-ring/50 block w-full rounded-sm text-left outline-none focus-visible:ring-3"
                :aria-pressed="row.id === selectedRow && !selectedColumn"
                @click="$emit('select', row.id)"
              >
                <span
                  class="block truncate font-medium hover:underline"
                  :class="row.id === selectedRow && 'text-primary'"
                >
                  {{ row.name }}
                </span>
                <span v-if="row.hint" class="text-muted-foreground block truncate text-xs">
                  {{ row.hint }}
                </span>
              </button>
            </th>
            <td v-for="(column, i) in columns" :key="column.id" class="p-1 last:pr-4">
              <button
                type="button"
                class="focus-visible:ring-ring/60 hover:ring-foreground/20 h-11 w-full rounded-md text-sm font-semibold tabular-nums outline-none hover:ring-2 focus-visible:ring-3"
                :class="[
                  toneClass[toneOf(row.values[i] ?? 0)],
                  isSelected(row.id, column.id) && 'ring-primary! ring-2',
                ]"
                :aria-pressed="isSelected(row.id, column.id)"
                :aria-label="`${row.name}, ${column.label}: ${format(row.values[i] ?? 0)}`"
                @click="$emit('select', row.id, column.id)"
              >
                {{ row.values[i] ? format(row.values[i]) : '–' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <ul class="flex flex-wrap gap-x-4 gap-y-1.5 border-t px-5 py-3">
      <li v-for="item in LEGEND" :key="item.key">
        <StatusBadge :tone="item.tone">{{ $t(`common.load.${item.key}`) }}</StatusBadge>
      </li>
    </ul>
  </PanelCard>
</template>
