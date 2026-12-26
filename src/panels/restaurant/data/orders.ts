import dayjs from 'dayjs'
import { personAt } from '@/lib/mocks/people'
import { createRandom, type Random } from '@/lib/mocks/random'
import type { MenuCategory, MenuItem } from '../menu'
import type { BoardStatus, Channel, Order, OrderLine, Table } from '../orders'

const SEED = 29
const HISTORY_DAYS = 35
const PEOPLE_COUNT = 250
/** Açılıştan (11:00) kapanışa saat başına ortalama sipariş; öğle ve akşam yoğundur. */
const FIRST_HOUR = 11
const HOURLY = [2, 6, 8, 5, 2, 2, 3, 6, 9, 9, 6, 3]
/** Pazardan cumartesiye günün yoğunluğu */
const WEEKDAY_FACTORS = [1.15, 0.75, 0.8, 0.85, 0.95, 1.3, 1.45]
/** Mutfak hazırlığa başlamadan geçen pay */
const TARGET_MARGIN = 6
const NOTE_RATE = 0.12
const NOTES: Record<MenuCategory, string[]> = {
  starter: ['Limon ayrı gelsin', 'Sos ayrı gelsin'],
  main: ['Az acılı', 'Soğansız', 'İyi pişmiş'],
  pizza: ['Mantarsız', 'İnce hamur'],
  dessert: ['Az şerbetli', 'Yemekten sonra'],
  drink: ['Buzsuz'],
}
/** 1'den büyük değer, menüde önde gelen ürünleri daha çok sattırır. */
const POPULARITY = 1.7

/** Şu anda mutfakta olanlar: kaç dakika önce geldiği ve hazırsa kaç dakikadır beklediği. */
const LIVE: { status: BoardStatus; ago: number; readyAgo?: number; servedAgo?: number }[] = [
  { status: 'served', ago: 66, readyAgo: 50, servedAgo: 47 },
  { status: 'served', ago: 52, readyAgo: 33, servedAgo: 31 },
  { status: 'served', ago: 41, readyAgo: 24, servedAgo: 20 },
  { status: 'ready', ago: 27, readyAgo: 8 },
  { status: 'preparing', ago: 26 },
  { status: 'ready', ago: 19, readyAgo: 2 },
  { status: 'preparing', ago: 17 },
  { status: 'preparing', ago: 11 },
  { status: 'preparing', ago: 8 },
  { status: 'new', ago: 5 },
  { status: 'new', ago: 3 },
  { status: 'new', ago: 1 },
]

const MEAL_MINUTES = [15, 40] as const
const CARD_RATE = 0.75

interface Context {
  menu: readonly MenuItem[]
  tables: readonly Table[]
  random: Random
}

export const targetOf = (items: readonly MenuItem[]): number =>
  Math.max(0, ...items.map(({ prepMinutes }) => prepMinutes)) + TARGET_MARGIN

function pickChannel(random: Random): Channel {
  const roll = random.next()
  return roll < 0.58 ? 'dineIn' : roll < 0.76 ? 'takeaway' : 'delivery'
}

/** Kişi başı bir ana yemek ya da pizza; yanında içecek, bazen başlangıç ve tatlı. */
function pickItems({ menu, random }: Context, guests: number): MenuItem[] {
  const available = menu.filter((item) => item.available)
  const pick = (category: MenuCategory) => {
    const items = available.filter((item) => item.category === category)
    return items[Math.floor(random.next() ** POPULARITY * items.length)] as MenuItem
  }
  return Array.from({ length: guests }).flatMap(() => [
    pick(random.next() < 0.68 ? 'main' : 'pizza'),
    ...(random.next() < 0.85 ? [pick('drink')] : []),
    ...(random.next() < 0.35 ? [pick('starter')] : []),
    ...(random.next() < 0.25 ? [pick('dessert')] : []),
  ])
}

function toLines(items: readonly MenuItem[], random: Random): OrderLine[] {
  return [...new Set(items)].map((item) => ({
    itemId: item.id,
    name: item.name,
    price: item.price,
    quantity: items.filter(({ id }) => id === item.id).length,
    note: random.next() < NOTE_RATE ? random.pick(NOTES[item.category]) : '',
  }))
}

function createOrder(context: Context, no: number, createdAt: dayjs.Dayjs): Order {
  const { random, tables } = context
  const channel = pickChannel(random)
  const isDineIn = channel === 'dineIn'
  const items = pickItems(context, random.int(1, isDineIn ? 4 : 2))
  const targetMinutes = targetOf(items)
  const readyAt = createdAt.add(Math.round(targetMinutes * (0.55 + random.next() * 0.6)), 'minute')
  const servedAt = readyAt.add(random.int(1, 6), 'minute')
  // Yemek bittikten sonra hesap kapanır; gel al ve paket baştan ödenir
  const paidAt = isDineIn
    ? servedAt.add(random.int(MEAL_MINUTES[0], MEAL_MINUTES[1]), 'minute')
    : createdAt
  return {
    id: `order-${createdAt.format('YYYYMMDD')}-${no}`,
    no,
    channel,
    tableId: isDineIn ? random.pick(tables).id : null,
    customer: isDineIn ? '' : personAt(random.int(0, PEOPLE_COUNT - 1)).name,
    lines: toLines(items, random),
    status: 'served',
    createdAt: createdAt.toISOString(),
    targetMinutes,
    readyAt: readyAt.toISOString(),
    servedAt: servedAt.toISOString(),
    paidAt: paidAt.toISOString(),
    payment: random.next() < CARD_RATE ? 'card' : 'cash',
  }
}

/** Bir günün sipariş saatleri, erkenden geçe. */
function timesOf(day: dayjs.Dayjs, random: Random): dayjs.Dayjs[] {
  const factor = WEEKDAY_FACTORS[day.day()] ?? 1
  return HOURLY.flatMap((average, i) => {
    const count = Math.round(average * factor * (0.7 + random.next() * 0.6))
    return Array.from({ length: count }, () => day.hour(FIRST_HOUR + i).minute(random.int(0, 59)))
  }).sort((a, b) => a.valueOf() - b.valueOf())
}

/** Bitmiş günlerin siparişleri. */
export function createHistory(
  menu: readonly MenuItem[],
  tables: readonly Table[],
  now = new Date(),
): Order[] {
  const context = { menu, tables, random: createRandom(SEED) }
  const today = dayjs(now).startOf('day')
  return Array.from({ length: HISTORY_DAYS }, (_, i) =>
    today.subtract(HISTORY_DAYS - i, 'day'),
  ).flatMap((day) =>
    timesOf(day, context.random).map((time, i) => createOrder(context, i + 1, time)),
  )
}

/** Bugünün teslim edilmiş siparişleri ve şu anda mutfakta olanlar. */
export function createTodayOrders(
  menu: readonly MenuItem[],
  tables: readonly Table[],
  now = new Date(),
): Order[] {
  const context = { menu, tables, random: createRandom(SEED + 1) }
  const current = dayjs(now)
  const liveStart = current.subtract(LIVE[0]?.ago ?? 0, 'minute')
  const earlier = timesOf(current.startOf('day'), context.random)
    .filter((time) => time.isBefore(liveStart))
    .map((time, i) => createOrder(context, i + 1, time))
    .map((order) => {
      // Hesabı henüz kapanmamış görünmesin: masalar canlı siparişlere kalır
      const paidAt =
        order.paidAt && order.paidAt < current.toISOString() ? order.paidAt : order.servedAt
      return { ...order, paidAt }
    })
  // Açık siparişler farklı masalarda durur
  const freeTables = [...tables]
  const live = LIVE.map(({ status, ago, readyAgo, servedAgo }, i) => {
    const order = createOrder(context, earlier.length + i + 1, current.subtract(ago, 'minute'))
    const at = (minutes?: number) =>
      minutes === undefined ? null : current.subtract(minutes, 'minute').toISOString()
    const [table] = freeTables.splice((i * 7) % freeTables.length, 1)
    return {
      ...order,
      status,
      tableId: order.channel === 'dineIn' ? (table?.id ?? null) : null,
      readyAt: at(readyAgo),
      servedAt: at(servedAgo),
      ...(order.channel === 'dineIn' && { paidAt: null, payment: null }),
    }
  })
  return [...earlier, ...live]
}
