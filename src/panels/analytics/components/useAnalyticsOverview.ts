import { changePct } from '@/lib/period'
import { CHANNELS, DEVICES } from '../sessions'
import { countBy } from '@/lib/count'
import { pageRows, summarize } from '../stats'
import { useAnalyticsStore } from '../store'

const TOP_PAGES = 6

export function useAnalyticsOverview() {
  const store = useAnalyticsStore()
  const now = computed(() => summarize(store.current))
  const before = computed(() => store.previous && summarize(store.previous))

  return {
    kpis: computed(() => {
      const kpi = (key: 'visitors' | 'views' | 'duration' | 'engagedRate') => ({
        value: now.value[key],
        change: before.value ? changePct(now.value[key], before.value[key]) : undefined,
      })
      return {
        visitors: kpi('visitors'),
        views: kpi('views'),
        duration: kpi('duration'),
        engagedRate: kpi('engagedRate'),
      }
    }),
    channels: computed(() => {
      const counts = countBy(store.current, ({ channel }) => channel)
      return CHANNELS.flatMap((id) => {
        const value = counts.find((item) => item.id === id)?.value ?? 0
        return value ? [{ id, value }] : []
      }).sort((a, b) => b.value - a.value)
    }),
    devices: computed(() => {
      const counts = countBy(store.current, ({ device }) => device)
      return DEVICES.map((id) => ({ id, value: counts.find((item) => item.id === id)?.value ?? 0 }))
    }),
    provinces: computed(
      (): Record<number, number> =>
        Object.fromEntries(
          countBy(store.current, ({ province }) => province).map(({ id, value }) => [id, value]),
        ),
    ),
    topPages: computed(() =>
      pageRows(store.current, store.pages)
        .filter(({ views }) => views)
        .sort((a, b) => b.views - a.views)
        .slice(0, TOP_PAGES),
    ),
  }
}
