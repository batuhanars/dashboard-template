import type { ChartOptions, TooltipItem } from 'chart.js'

const BASE_DURATION_MS = 900
const STAGGER_MS = 45
const MAX_STAGGER_MS = 500

const TOKENS = {
  series1: '--chart-1',
  series2: '--chart-2',
  series3: '--chart-3',
  series4: '--chart-4',
  series5: '--chart-5',
  success: '--chart-success',
  warning: '--chart-warning',
  danger: '--chart-danger',
  muted: '--chart-muted',
  grid: '--chart-grid',
  tick: '--chart-tick',
  surface: '--card',
  text: '--foreground',
  border: '--border',
} as const

export type ChartColors = Record<keyof typeof TOKENS, string>

export interface CartesianConfig {
  formatValue?: (value: number) => string
  formatTick?: (value: number) => string
  horizontal?: boolean
  stacked?: boolean
  legend?: boolean
}

function readColors(): ChartColors {
  const styles = getComputedStyle(document.documentElement)
  return Object.fromEntries(
    Object.entries(TOKENS).map(([name, token]) => [name, styles.getPropertyValue(token).trim()]),
  ) as ChartColors
}

/** Grafik renklerini style.css'teki token'lardan okur; tema değişince yeniden hesaplanır. */
export function useChartTheme() {
  const { theme } = useTheme()
  const reducedMotion = usePreferredReducedMotion()

  const colors = computed<ChartColors>(() => {
    void theme.value
    return readColors()
  })

  const animation = computed(() => {
    if (reducedMotion.value === 'reduce') return false as const
    return {
      duration: BASE_DURATION_MS,
      easing: 'easeOutQuart' as const,
      // Yalnızca ilk çizimde sırayla gelsin; hover gibi güncellemeler gecikmesin
      delay: (ctx: { type: string; mode?: string; dataIndex?: number }) =>
        ctx.type === 'data' && ctx.mode === 'default'
          ? Math.min((ctx.dataIndex ?? 0) * STAGGER_MS, MAX_STAGGER_MS)
          : 0,
    }
  })

  const tooltip = computed(() => ({
    backgroundColor: colors.value.surface,
    titleColor: colors.value.text,
    bodyColor: colors.value.tick,
    borderColor: colors.value.border,
    borderWidth: 1,
    padding: 10,
    cornerRadius: 8,
    boxPadding: 4,
    usePointStyle: true,
  }))

  function cartesianOptions(config: CartesianConfig = {}): ChartOptions<'line' | 'bar'> {
    const { horizontal = false, stacked = false, legend = false } = config
    const formatValue = config.formatValue ?? String
    const formatTick = config.formatTick ?? formatValue
    const { grid, tick } = colors.value

    const category = {
      stacked,
      grid: { display: false },
      border: { color: grid },
      ticks: { color: tick, maxRotation: 0, autoSkipPadding: 16 },
    }
    const value = {
      stacked,
      beginAtZero: true,
      grid: { color: grid },
      border: { display: false },
      ticks: {
        color: tick,
        maxTicksLimit: 6,
        callback: (tickValue: string | number) => formatTick(Number(tickValue)),
      },
    }

    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: animation.value as ChartOptions<'line' | 'bar'>['animation'],
      indexAxis: horizontal ? 'y' : 'x',
      interaction: { mode: 'index', axis: horizontal ? 'y' : 'x', intersect: false },
      plugins: {
        legend: {
          display: legend,
          position: 'top',
          align: 'end',
          labels: {
            color: tick,
            usePointStyle: true,
            pointStyle: 'circle',
            boxHeight: 6,
            padding: 16,
          },
        },
        tooltip: {
          ...tooltip.value,
          callbacks: {
            label: (item: TooltipItem<'line' | 'bar'>) =>
              ` ${item.dataset.label}: ${formatValue(Number(item.raw))}`,
          },
        },
      },
      scales: horizontal ? { x: value, y: category } : { x: category, y: value },
    }
  }

  return { theme, colors, animation, tooltip, cartesianOptions }
}
