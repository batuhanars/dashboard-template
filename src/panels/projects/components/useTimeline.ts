import dayjs from 'dayjs'
import { daysBetween, shiftDate, weekOf, type PhaseId } from '../projects'

export interface TimelineBar {
  id: string
  phase: PhaseId
  label: string
  start: string
  end: string
  /** 0–100 */
  progress: number
}
export interface TimelineRow {
  id: string
  name: string
  hint?: string
  /** Verilirse ad projeye bağlanır. */
  projectId?: string
  bars: TimelineBar[]
}

/** Şeridin iki ucunda bırakılan boşluk, gün */
const MARGIN_DAYS = 7
/** Her günün en az genişliği */
export const DAY_PX = 7

/** Çubukların ve ay başlıklarının yerini, görünen aralığın yüzdesi olarak hesaplar. */
export function useTimeline(rows: () => readonly TimelineRow[], today: () => string) {
  const { locale } = useI18n()

  const range = computed(() => {
    const bars = rows().flatMap((row) => row.bars)
    const starts = [today(), ...bars.map(({ start }) => start)].sort()
    const ends = [today(), ...bars.map(({ end }) => end)].sort()
    const start = weekOf(shiftDate(starts[0] ?? today(), -MARGIN_DAYS))
    const end = shiftDate(ends.at(-1) ?? today(), MARGIN_DAYS)
    return { start, end, days: daysBetween(start, end) + 1 }
  })
  const leftOf = (date: string) => (daysBetween(range.value.start, date) / range.value.days) * 100
  /** Bitiş günü dahildir. */
  const placeOf = ({ start, end }: { start: string; end: string }) => ({
    left: `${leftOf(start)}%`,
    width: `${((daysBetween(start, end) + 1) / range.value.days) * 100}%`,
  })

  const months = computed(() => {
    const { start, end } = range.value
    const first = dayjs(start).startOf('month')
    return Array.from({ length: dayjs(end).diff(first, 'month') + 1 }, (_, i) => {
      const month = first.add(i, 'month')
      const from = month.format('YYYY-MM-DD')
      const to = month.endOf('month').format('YYYY-MM-DD')
      const visible = { start: from < start ? start : from, end: to > end ? end : to }
      return {
        key: from,
        label: month.locale(locale.value).format('MMMM'),
        style: placeOf(visible),
      }
    })
  })

  return {
    months,
    placeOf,
    todayLeft: computed(() => leftOf(today())),
    minWidth: computed(() => `${range.value.days * DAY_PX}px`),
  }
}
