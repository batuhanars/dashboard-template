export type ChartColor = 1 | 2 | 3 | 4 | 5

/** Grafik renklerinin sınıfları: soluk zemin, dolgu ve lejant noktası. */
export const chartColorClass: Record<ChartColor, { soft: string; fill: string; dot: string }> = {
  1: { soft: 'bg-chart-1/20', fill: 'bg-chart-1/45', dot: 'bg-chart-1' },
  2: { soft: 'bg-chart-2/20', fill: 'bg-chart-2/45', dot: 'bg-chart-2' },
  3: { soft: 'bg-chart-3/20', fill: 'bg-chart-3/45', dot: 'bg-chart-3' },
  4: { soft: 'bg-chart-4/20', fill: 'bg-chart-4/45', dot: 'bg-chart-4' },
  5: { soft: 'bg-chart-5/20', fill: 'bg-chart-5/45', dot: 'bg-chart-5' },
}
