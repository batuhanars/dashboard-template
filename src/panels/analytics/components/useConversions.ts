import { changePct } from '@/lib/period'
import { CHANNELS, DEVICES, STEPS, type Session, type Step } from '../sessions'
import { countBy } from '@/lib/count'
import { conversionRate, depthOf, funnelOf } from '../stats'
import { useAnalyticsStore } from '../store'

const LAST_PAGES = 5

export function useConversions() {
  const store = useAnalyticsStore()
  const { param, patch } = useListQuery()

  const funnel = computed(() => funnelOf(store.current, store.stepOf))
  /** Son basamakta kayıp olmadığı için seçilemez. */
  const lossSteps = STEPS.slice(0, -1)
  const largestLoss = computed(
    () =>
      [...funnel.value]
        .filter(({ step }) => step !== 'visit')
        .sort((a, b) => (b.lostShare ?? 0) - (a.lostShare ?? 0))[0]?.step ?? 'product',
  )
  const selected = computed<Step | null>({
    get: () => lossSteps.find((step) => step === param('step')) ?? largestLoss.value,
    set: (value) => patch({ step: value ?? undefined }),
  })
  /** Seçili basamağa kadar gelip ilerlemeyen ziyaretler */
  const lost = computed(() =>
    store.current.filter(
      (session) =>
        depthOf(session, store.stepOf) === STEPS.indexOf(selected.value ?? largestLoss.value),
    ),
  )
  const rateOf = (sessions: readonly Session[]) => conversionRate(sessions, store.stepOf)

  function breakdown<K extends string>(ids: readonly K[], keyOf: (session: Session) => K) {
    return ids
      .map((id) => {
        const sessions = store.current.filter((session) => keyOf(session) === id)
        const steps = funnelOf(sessions, store.stepOf)
        const countOf = (step: Step) => steps.find((item) => item.step === step)?.count ?? 0
        return {
          id,
          sessions: sessions.length,
          cart: countOf('cart'),
          purchase: countOf('purchase'),
          rate: rateOf(sessions),
        }
      })
      .filter(({ sessions }) => sessions)
      .sort((a, b) => b.rate - a.rate)
  }

  return {
    funnel,
    selected,
    rateOf,
    kpis: computed(() => {
      const purchases = funnel.value.at(-1)?.count ?? 0
      const before = store.previous && funnelOf(store.previous, store.stepOf)
      const carts = funnel.value.find(({ step }) => step === 'cart')?.count ?? 0
      const rate = rateOf(store.current)
      return {
        rate: {
          value: rate,
          change: store.previous ? changePct(rate, rateOf(store.previous)) : undefined,
        },
        purchases: {
          value: purchases,
          change: before ? changePct(purchases, before.at(-1)?.count ?? 0) : undefined,
        },
        abandoned: carts ? ((carts - purchases) / carts) * 100 : 0,
      }
    }),
    lostPages: computed(() =>
      countBy(lost.value, ({ pages }) => pages.at(-1) ?? '')
        .slice(0, LAST_PAGES)
        .map((item) => ({ ...item, name: store.findPage(item.id)?.title ?? item.id })),
    ),
    channels: computed(() => breakdown(CHANNELS, ({ channel }) => channel)),
    devices: computed(() => breakdown(DEVICES, ({ device }) => device)),
  }
}

export type Conversions = ReturnType<typeof useConversions>
