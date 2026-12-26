import dayjs from 'dayjs'
import { bucketsOf, changePct, sumBy, sumByBucket } from '@/lib/period'
import {
  CHANNELS,
  isOpenOrder,
  minutesBetween,
  orderTimer,
  orderTotal,
  type Order,
} from '../orders'
import { useRestaurantStore } from '../store'

const WEEK = 7
const TREND_DAYS = 14
const MONTH = 30
const LIST_COUNT = 6
/** Grafikteki saatler: açılıştan kapanışa */
const HOURS = Array.from({ length: 12 }, (_, i) => i + 11)
/** Olağan günün ortalaması, geçmişteki kaç haftanın aynı gününden alınır */
const USUAL_WEEKS = 4

const revenueOf = (orders: readonly Order[]) =>
  orders.reduce((sum, order) => sum + orderTotal(order), 0)
const averageOf = (values: readonly number[]) =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0

/** Özet sayfası: bugünün satışları, saatlere göre yoğunluk ve mutfaktaki siparişler. */
export function useRestaurantOverview() {
  const store = useRestaurantStore()

  const today = computed(() => dayjs(store.now).startOf('day'))
  const todayOrders = computed(() => store.orders.filter(({ status }) => status !== 'cancelled'))
  const daysAgo = (days: number) => today.value.subtract(days, 'day')
  /** Bugün dahil son `days` günün siparişleri */
  const recent = (days: number) => {
    const since = daysAgo(days - 1).toISOString()
    return [...store.history.filter(({ createdAt }) => createdAt >= since), ...todayOrders.value]
  }

  const kpis = computed(() => {
    // Yarım gün, geçen haftanın aynı saatine kadar olan kısmıyla karşılaştırılır
    const [from, to] = [
      daysAgo(WEEK).toISOString(),
      dayjs(store.now).subtract(WEEK, 'day').toISOString(),
    ]
    const previous = store.history.filter(({ createdAt }) => createdAt >= from && createdAt <= to)
    // Bugün bitmediği için eğilime katılmaz
    const days = bucketsOf({ start: daysAgo(TREND_DAYS), end: today.value }, 'day')
    const trendOf = (value: (order: Order) => number) =>
      sumByBucket(
        store.history.map((order) => [order.createdAt, value(order)] as const),
        days,
        'day',
      )
    const [revenue, previousRevenue] = [revenueOf(todayOrders.value), revenueOf(previous)]
    const count = todayOrders.value.length
    const prepTimes = todayOrders.value.flatMap(({ createdAt, readyAt }) =>
      readyAt ? minutesBetween(createdAt, readyAt) : [],
    )
    return {
      revenue: {
        value: revenue,
        change: changePct(revenue, previousRevenue),
        trend: trendOf(orderTotal),
      },
      orders: {
        value: count,
        change: changePct(count, previous.length),
        trend: trendOf(() => 1),
      },
      average: count ? revenue / count : 0,
      prepMinutes: averageOf(prepTimes),
    }
  })

  const hourly = computed(() => {
    const sameDays = Array.from({ length: USUAL_WEEKS }, (_, i) =>
      daysAgo((i + 1) * WEEK).format('YYYY-MM-DD'),
    )
    const usual = store.history
      .map(({ createdAt }) => dayjs(createdAt))
      .filter((time) => sameDays.includes(time.format('YYYY-MM-DD')))
    const countAt = (times: readonly dayjs.Dayjs[], hour: number) =>
      times.filter((time) => time.hour() === hour).length
    const current = todayOrders.value.map(({ createdAt }) => dayjs(createdAt))
    return HOURS.map((hour) => ({
      hour,
      // Henüz gelmemiş saatler boş kalır
      today: hour <= dayjs(store.now).hour() ? countAt(current, hour) : null,
      usual: Math.round((countAt(usual, hour) / USUAL_WEEKS) * 10) / 10,
    }))
  })

  return {
    kpis,
    hourly,
    channels: computed(() => {
      const orders = recent(MONTH)
      return CHANNELS.map((channel) => ({
        channel,
        count: orders.filter((order) => order.channel === channel).length,
      }))
    }),
    /** Haftanın en çok satan yemekleri; içecekler sayılmaz. */
    bestSellers: computed(() => {
      const names = new Map(
        store.menu.filter(({ category }) => category !== 'drink').map(({ id, name }) => [id, name]),
      )
      return sumBy(
        recent(WEEK).flatMap(({ lines }) =>
          lines.map(({ itemId, quantity }) => [itemId, quantity] as const),
        ),
      )
        .flatMap(({ id, value }) => {
          const name = names.get(id)
          return name ? [{ id, value, name }] : []
        })
        .slice(0, LIST_COUNT)
    }),
    /** Açık siparişler: gecikenler önde, sonra en uzun bekleyen. */
    kitchen: computed(() =>
      store.orders
        .filter(isOpenOrder)
        .map((order) => ({ order, ...orderTimer(order, store.now) }))
        .sort(
          (a, b) =>
            Number(b.tone === 'danger') - Number(a.tone === 'danger') || b.minutes - a.minutes,
        ),
    ),
    listCount: LIST_COUNT,
  }
}

export type RestaurantOverview = ReturnType<typeof useRestaurantOverview>
