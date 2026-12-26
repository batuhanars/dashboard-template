<script setup lang="ts">
import { formatDayMonth, formatNumber } from '@/lib/format'
import { toneClass, type Tone } from '@/lib/tones'
import { CAPACITY, loadTone, type WorkloadRow } from './useWorkload'

defineProps<{
  weeks: readonly string[]
  rows: readonly WorkloadRow[]
  memberId?: string
  week: string | null
}>()
defineEmits<{ select: [memberId: string, week?: string] }>()

const LEGEND: { tone: Tone; key: string }[] = [
  { tone: 'success', key: 'free' },
  { tone: 'warning', key: 'busy' },
  { tone: 'danger', key: 'over' },
]
</script>

<template>
  <PanelCard
    :title="$t('projects.team.workload')"
    :subtitle="$t('projects.team.workloadDesc', { count: CAPACITY })"
    flush
  >
    <div class="overflow-x-auto border-t">
      <table class="w-full min-w-[42rem] table-fixed text-sm">
        <thead>
          <tr class="text-muted-foreground text-xs">
            <th
              scope="col"
              class="bg-card sticky left-0 z-10 w-44 px-5 py-2.5 text-left font-medium"
            >
              {{ $t('projects.team.member') }}
            </th>
            <th v-for="(item, i) in weeks" :key="item" scope="col" class="px-1 py-2.5 font-medium">
              {{ i ? formatDayMonth(item) : $t('projects.team.thisWeek') }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.id" class="border-t">
            <th scope="row" class="bg-card sticky left-0 z-10 px-5 py-2 text-left font-normal">
              <button
                type="button"
                class="focus-visible:ring-ring/50 block w-full rounded-sm text-left outline-none focus-visible:ring-3"
                :aria-pressed="row.id === memberId && !week"
                @click="$emit('select', row.id)"
              >
                <span
                  class="block truncate font-medium hover:underline"
                  :class="row.id === memberId && 'text-primary'"
                >
                  {{ row.name }}
                </span>
                <span class="text-muted-foreground block truncate text-xs">
                  {{ $t(`projects.role.${row.role}`) }}
                </span>
              </button>
            </th>
            <td v-for="cell in row.cells" :key="cell.week" class="p-1 last:pr-4">
              <button
                type="button"
                class="focus-visible:ring-ring/60 hover:ring-foreground/20 h-11 w-full rounded-md text-sm font-semibold tabular-nums outline-none hover:ring-2 focus-visible:ring-3"
                :class="[
                  toneClass[loadTone(cell.hours)],
                  row.id === memberId && cell.week === week && 'ring-primary! ring-2',
                ]"
                :aria-pressed="row.id === memberId && cell.week === week"
                :aria-label="
                  $t('projects.team.cell', {
                    name: row.name,
                    week: formatDayMonth(cell.week),
                    hours: formatNumber(cell.hours),
                  })
                "
                @click="$emit('select', row.id, cell.week)"
              >
                {{ cell.hours ? $t('projects.hours', { count: formatNumber(cell.hours) }) : '–' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <ul class="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1.5 border-t px-5 py-3 text-xs">
      <li v-for="item in LEGEND" :key="item.key">
        <StatusBadge :tone="item.tone">{{ $t(`projects.team.legend.${item.key}`) }}</StatusBadge>
      </li>
    </ul>
  </PanelCard>
</template>
