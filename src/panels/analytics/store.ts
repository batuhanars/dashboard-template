import dayjs from 'dayjs'
import { presetRange, type DateRange } from '@/lib/date-range'
import { dayCount, granularityOf } from '@/lib/period'
import { pageSpecs } from './data/pages'
import { createSessions } from './data/sessions'
import type { Channel, Device, Page, Session, Step } from './sessions'
import { inRange } from './stats'

/**
 * Panelin ortak verisi ve süzgeçleri. Süzgeçler burada durur: sayfa değişince
 * aynı tarih ve aynı kitleyle devam edilir.
 */
export const useAnalyticsStore = defineStore('panel-analytics', () => {
  const pages: Page[] = pageSpecs.map(({ id, path, title, step }) => ({ id, path, title, step }))
  const sessions = shallowRef<Session[]>(createSessions())

  const range = ref<DateRange>(presetRange('last30'))
  const channel = ref<Channel | 'all'>('all')
  const device = ref<Device | 'all'>('all')
  const province = ref<number | null>(null)

  const audience = computed(() =>
    sessions.value.filter(
      (session) =>
        (channel.value === 'all' || session.channel === channel.value) &&
        (device.value === 'all' || session.device === device.value) &&
        (province.value === null || session.province === province.value),
    ),
  )
  const current = computed(() => audience.value.filter((session) => inRange(session, range.value)))

  /** Seçili aralıktan hemen önceki aynı uzunlukta dönem; kayıtlar yetmiyorsa null */
  const previousRange = computed<DateRange | null>(() => {
    const days = dayCount(range.value)
    const shift = (day: string) => dayjs(day).subtract(days, 'day').format('YYYY-MM-DD')
    const previous = { from: shift(range.value.from), to: shift(range.value.to) }
    return previous.from >= (sessions.value[0]?.day ?? '') ? previous : null
  })
  const previous = computed(() => {
    const target = previousRange.value
    if (!target) return null
    const now = dayjs()
    // Bugün bitmediyse önceki dönemin son günü de aynı saate kadar sayılır
    const lastHour = range.value.to === now.format('YYYY-MM-DD') ? now.hour() : 23
    return audience.value.filter(
      (session) =>
        inRange(session, target) && (session.day !== target.to || session.hour <= lastHour),
    )
  })

  const pageById = new Map(pages.map((page) => [page.id, page]))
  const findPage = (id: string) => pageById.get(id)
  const stepOf = (id: string): Step => pageById.get(id)?.step ?? 'visit'

  function clearFilters() {
    channel.value = 'all'
    device.value = 'all'
    province.value = null
  }

  return {
    pages,
    range,
    channel,
    device,
    province,
    current,
    previous,
    previousRange,
    granularity: computed(() => granularityOf(dayCount(range.value))),
    isFiltered: computed(
      () => channel.value !== 'all' || device.value !== 'all' || province.value !== null,
    ),
    findPage,
    stepOf,
    clearFilters,
  }
})
