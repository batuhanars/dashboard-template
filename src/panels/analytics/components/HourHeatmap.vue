<script setup lang="ts">
import dayjs from 'dayjs'
import { formatNumber } from '@/lib/format'
import { hourGrid } from '../stats'
import { useAnalyticsStore } from '../store'

/** Haftanın gününe ve saate göre yoğunluk */
const MIN_OPACITY = 0.06
const LABEL_EVERY = 3

const { locale } = useI18n()
const store = useAnalyticsStore()
const grid = computed(() => hourGrid(store.current, (day) => (dayjs(day).day() + 6) % 7))
const max = computed(() => Math.max(1, ...grid.value.flat()))
/** 2024-01-01 pazartesidir. */
const days = computed(() =>
  Array.from({ length: 7 }, (_, i) =>
    dayjs('2024-01-01').add(i, 'day').locale(locale.value).format('ddd'),
  ),
)
const hourText = (hour: number) => `${String(hour).padStart(2, '0')}:00`

const hovered = ref<{ day: number; hour: number } | null>(null)
const busiest = computed(() => {
  const cells = grid.value.flatMap((row, day) => row.map((value, hour) => ({ day, hour, value })))
  return cells.reduce((best, cell) => (cell.value > best.value ? cell : best), {
    day: 0,
    hour: 0,
    value: 0,
  })
})
/** Üzerine gelinen hücre; yoksa en yoğun saat */
const shown = computed(() => hovered.value ?? busiest.value)
</script>

<template>
  <PanelCard :title="$t('analytics.overview.hours')" :subtitle="$t('analytics.overview.hoursDesc')">
    <div class="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-2" @mouseleave="hovered = null">
      <template v-for="(row, day) in grid" :key="day">
        <span class="text-muted-foreground flex items-center text-xs">{{ days[day] }}</span>
        <div class="grid grid-cols-24">
          <span
            v-for="(value, hour) in row"
            :key="hour"
            class="p-px"
            @mouseenter="hovered = { day, hour }"
          >
            <span
              class="bg-chart-1 block h-6 rounded-[3px]"
              :style="{ opacity: MIN_OPACITY + (value / max) * (1 - MIN_OPACITY) }"
            />
          </span>
        </div>
      </template>
      <span />
      <div class="text-muted-foreground mt-1 grid grid-cols-8 text-[0.625rem] tabular-nums">
        <span v-for="i in 24 / LABEL_EVERY" :key="i">{{ hourText((i - 1) * LABEL_EVERY) }}</span>
      </div>
    </div>
    <p class="text-muted-foreground mt-4 border-t pt-3 text-xs">
      {{ $t(hovered ? 'analytics.overview.hourCell' : 'analytics.overview.busiest') }}
      <span class="text-foreground font-semibold tabular-nums">
        {{ days[shown.day] }} {{ hourText(shown.hour) }}
      </span>
      ·
      {{
        $t(
          'analytics.sessionCount',
          { count: formatNumber(grid[shown.day]?.[shown.hour] ?? 0) },
          grid[shown.day]?.[shown.hour] ?? 0,
        )
      }}
    </p>
  </PanelCard>
</template>
