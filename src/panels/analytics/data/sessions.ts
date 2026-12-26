import dayjs from 'dayjs'
import { createRandom, type Random } from '@/lib/mocks/random'
import type { Channel, Device, Session } from '../sessions'
import { pageSpecs, type PageSpec } from './pages'

const SEED = 73
/** Bir yıllık aralık seçilebilsin diye */
export const DAY_COUNT = 400
/** Açılıştaki ve bugünkü günlük ziyaret; arada yavaşça büyür. */
const DAILY = { first: 80, last: 170 }
const MAX_PAGES = 12
const RETURNING_RATE = 0.32
const RECENT_VISITORS = 2500

const CHANNEL_WEIGHTS: Record<Channel, number> = {
  search: 38,
  ads: 17,
  social: 16,
  direct: 15,
  email: 7,
  referral: 7,
}
const DEVICE_WEIGHTS: Record<Device, number> = { mobile: 64, desktop: 31, tablet: 5 }
/** Gelinen yere göre ilgi: 1'in altı siteden daha çabuk çıkar. */
const CHANNEL_INTEREST: Record<Channel, number> = {
  search: 1,
  ads: 0.9,
  social: 0.7,
  direct: 1.15,
  email: 1.35,
  referral: 1.05,
}
const DEVICE_INTEREST: Record<Device, number> = { mobile: 0.9, desktop: 1.2, tablet: 1 }
// prettier-ignore
const PROVINCE_WEIGHTS: Record<number, number> = {
  34: 300, 6: 118, 35: 96, 16: 62, 7: 52, 1: 34, 41: 40, 42: 32, 27: 28, 33: 24, 55: 22, 26: 21,
  20: 20, 48: 19, 9: 18, 10: 18, 45: 17, 54: 17, 59: 16, 61: 15, 38: 15, 31: 14, 21: 11, 63: 9,
  17: 9, 52: 8, 44: 8, 25: 7, 23: 6, 65: 6, 32: 6, 3: 6, 43: 5, 22: 5, 39: 5, 67: 5, 81: 5, 14: 4,
  64: 4, 28: 4, 60: 4, 19: 4, 58: 4, 46: 6, 2: 4, 47: 4, 51: 3, 50: 3, 68: 3, 66: 2, 77: 4, 53: 3,
}
// prettier-ignore
const HOUR_WEIGHTS = [3, 2, 1, 1, 1, 1, 2, 4, 6, 8, 9, 9, 10, 9, 8, 8, 8, 9, 10, 12, 15, 16, 12, 7]
/** Pazardan cumartesiye */
const WEEKDAY_FACTORS = [1.22, 0.98, 0.92, 0.94, 0.97, 0.95, 1.12]

const specById = new Map(pageSpecs.map((page) => [page.id, page]))
const landingWeights = Object.fromEntries(pageSpecs.map(({ id, landing }) => [id, landing]))

/** Ağırlıklara göre seçen işlev; toplamlar bir kez hesaplanır. */
function createPicker<K extends string>(weights: Record<K, number>) {
  let total = 0
  const steps = Object.entries<number>(weights).map(([key, weight]) => {
    total += weight
    return { key: key as K, until: total }
  })
  return (random: Random): K => {
    const roll = random.next() * total
    return (steps.find(({ until }) => roll < until) ?? steps[0])?.key as K
  }
}
const pickLanding = createPicker(landingWeights)
const pickChannel = createPicker(CHANNEL_WEIGHTS)
const pickDevice = createPicker(DEVICE_WEIGHTS)
const pickProvince = createPicker(PROVINCE_WEIGHTS as Record<string, number>)
const pickHour = createPicker(Object.fromEntries(HOUR_WEIGHTS.entries()) as Record<string, number>)
const nextPickers = new Map(pageSpecs.map(({ id, next }) => [id, createPicker(next)]))

/** Sayfada geçen süre: çoğu kısa, azı uzun */
const readingTime = ({ seconds }: PageSpec, random: Random) =>
  Math.max(3, Math.round(seconds * (0.25 + random.next() ** 2 * 2.4)))

export const nextPageOf = (pageId: string, random: Random): string =>
  nextPickers.get(pageId)?.(random) ?? 'home'
export const exitRateOf = (pageId: string): number => specById.get(pageId)?.exit ?? 1

function createVisit(interest: number, random: Random) {
  const pages: string[] = []
  const seconds: number[] = []
  let page = specById.get(pickLanding(random))
  while (page && pages.length < MAX_PAGES) {
    pages.push(page.id)
    seconds.push(readingTime(page, random))
    if (random.next() < page.exit / interest) break
    page = specById.get(nextPageOf(page.id, random))
  }
  return { pages, seconds }
}

/** Kim, nereden, neyle geldi; canlı görünüm de bunu kullanır. */
export const pickProfile = (random: Random) => ({
  channel: pickChannel(random),
  device: pickDevice(random),
  province: Number(pickProvince(random)),
})
export const pickLandingPage = pickLanding

/** Eskiden yeniye, bugün şu ana kadar */
export function createSessions(): Session[] {
  const random = createRandom(SEED)
  const now = dayjs()
  const sessions: Session[] = []
  let visitorCount = 0
  for (let i = 0; i < DAY_COUNT; i++) {
    const date = now.subtract(DAY_COUNT - 1 - i, 'day')
    const day = date.format('YYYY-MM-DD')
    const isToday = i === DAY_COUNT - 1
    const base = DAILY.first + ((DAILY.last - DAILY.first) * i) / DAY_COUNT
    const factor = (WEEKDAY_FACTORS[date.day()] ?? 1) * (0.88 + random.next() * 0.24)
    for (let left = Math.round(base * factor); left > 0; left--) {
      const profile = pickProfile(random)
      const interest = CHANNEL_INTEREST[profile.channel] * DEVICE_INTEREST[profile.device]
      const isReturning = visitorCount > 0 && random.next() < RETURNING_RATE
      const visitorId = isReturning
        ? visitorCount - random.int(0, Math.min(visitorCount, RECENT_VISITORS) - 1)
        : ++visitorCount
      const hour = Number(pickHour(random))
      const visit = createVisit(interest, random)
      if (isToday && hour > now.hour()) continue
      sessions.push({ day, hour, visitorId, ...profile, ...visit })
    }
  }
  return sessions
}
