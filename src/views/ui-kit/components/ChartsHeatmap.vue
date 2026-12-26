<script setup lang="ts">
const { t, locale } = useI18n()

const HOURS = [8, 10, 12, 14, 16, 18, 20, 22]
const LEVELS = [0.08, 0.25, 0.45, 0.7, 1]
const VISITS = [
  [12, 34, 58, 49, 41, 62, 71, 30],
  [15, 38, 61, 52, 44, 66, 75, 33],
  [14, 41, 66, 55, 47, 70, 78, 35],
  [16, 39, 63, 57, 50, 73, 82, 38],
  [18, 44, 70, 60, 58, 81, 90, 52],
  [9, 28, 54, 63, 68, 84, 96, 71],
  [6, 21, 47, 55, 60, 72, 79, 44],
]
const MAX_VISITS = Math.max(...VISITS.flat())

const days = computed(() =>
  // 5 Ocak 2026 pazartesi
  VISITS.map((_, i) =>
    new Intl.DateTimeFormat(locale.value, { weekday: 'short' }).format(new Date(2026, 0, 5 + i)),
  ),
)

function opacity(value: number): number {
  return LEVELS[Math.min(Math.floor((value / MAX_VISITS) * LEVELS.length), LEVELS.length - 1)]
}

function hourLabel(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`
}

function cellLabel(day: number, hour: number): string {
  return `${days.value[day]} ${hourLabel(HOURS[hour])} · ${t('uiKit.charts.visits', { count: VISITS[day][hour] })}`
}
</script>

<template>
  <PanelCard :title="$t('uiKit.charts.heatmap')" :subtitle="$t('uiKit.charts.heatmapDesc')">
    <template #actions>
      <div class="text-muted-foreground flex items-center gap-1.5 text-xs">
        {{ $t('uiKit.charts.less') }}
        <span
          v-for="level in LEVELS"
          :key="level"
          class="bg-chart-1 size-3 rounded-sm"
          :style="{ opacity: level }"
        />
        {{ $t('uiKit.charts.more') }}
      </div>
    </template>

    <div class="relative overflow-x-auto">
      <table class="w-full min-w-lg table-fixed border-separate border-spacing-1 text-xs">
        <thead>
          <tr class="text-muted-foreground">
            <th class="w-10" />
            <th v-for="hour in HOURS" :key="hour" class="pb-1 font-normal tabular-nums">
              {{ hourLabel(hour) }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, d) in VISITS" :key="d">
            <th class="text-muted-foreground text-left font-normal">{{ days[d] }}</th>
            <td v-for="(value, h) in row" :key="h" class="p-0" :data-tip="cellLabel(d, h)">
              <div
                class="cell bg-chart-1 h-7 rounded-md"
                :style="{ opacity: opacity(value), animationDelay: `${(d + h) * 35}ms` }"
              />
              <span class="sr-only">{{ value }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </PanelCard>
</template>

<style scoped>
.cell {
  animation: appear 0.4s ease-out backwards;
}
@keyframes appear {
  from {
    opacity: 0;
    transform: scale(0.7);
  }
}
@media (prefers-reduced-motion: reduce) {
  .cell {
    animation: none;
  }
}
</style>
