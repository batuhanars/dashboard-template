import type { KpiMetric } from '@/types/api'
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format'

export const kpiFormatters: Record<KpiMetric['key'], (value: number) => string> = {
  revenue: (value) => formatCurrency(Math.round(value)),
  users: (value) => formatNumber(Math.round(value)),
  orders: (value) => formatNumber(Math.round(value)),
  conversion: (value) => formatPercent(value, 2),
}
