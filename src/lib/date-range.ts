import dayjs from 'dayjs'

/** Gün aralığı; iki uç da dahil, `YYYY-MM-DD`. */
export interface DateRange {
  from: string
  to: string
}

export const DATE_RANGE_PRESETS = [
  'today',
  'last7',
  'last30',
  'thisMonth',
  'lastMonth',
  'thisYear',
] as const
export type DateRangePreset = (typeof DATE_RANGE_PRESETS)[number]

const ISO_DAY = 'YYYY-MM-DD'

export function presetRange(preset: DateRangePreset, now = dayjs()): DateRange {
  const lastMonth = now.subtract(1, 'month')
  const bounds = {
    today: [now, now],
    last7: [now.subtract(6, 'day'), now],
    last30: [now.subtract(29, 'day'), now],
    thisMonth: [now.startOf('month'), now],
    lastMonth: [lastMonth.startOf('month'), lastMonth.endOf('month')],
    thisYear: [now.startOf('year'), now],
  }[preset]
  const [from, to] = bounds.map((date) => date.format(ISO_DAY))
  return { from, to }
}

/** Aralık hazır seçeneklerden birine denk geliyorsa onu döner. */
export function presetOf(range: DateRange, now = dayjs()): DateRangePreset | null {
  const matches = (preset: DateRangePreset) => {
    const { from, to } = presetRange(preset, now)
    return from === range.from && to === range.to
  }
  return DATE_RANGE_PRESETS.find(matches) ?? null
}
