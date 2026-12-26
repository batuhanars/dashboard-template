import dayjs from 'dayjs'
import { personAt } from '@/lib/mocks/people'
import { createRandom, type Random } from '@/lib/mocks/random'
import type { Branch, Courier } from '../branches'
import {
  FAIL_REASONS,
  priceOf,
  promiseOf,
  type Party,
  type Shipment,
  type ShipmentDraft,
  type ShipmentEvent,
} from '../shipments'
import { branchWeights } from './branches'

const SEED = 58
const DAYS = 38
const FIRST_NO = 4_820_031_700
const NO_STEP = 37
const PERSON_COUNT = 300
const WEEKDAY_COUNT = [85, 125] as const
const SUNDAY_COUNT = [18, 28] as const
const COMPANY_RATE = 0.65
const EXPRESS_RATE = 0.25
/** Uzun yol: standart gönderinin bir gün daha yolda kalma olasılığı */
const SLOW_RATE = 0.35
const DELAY_RATE = 0.1
/** Şubeye öğleden sonra ulaşan gönderi ertesi sabah dağıtıma çıkar. */
const AFTERNOON_RATE = 0.3
const FIRST_FAIL_RATE = 0.13
const NEXT_FAIL_RATE = 0.3
const MAX_ATTEMPTS = 3

const COMPANIES = [
  'Nova Tekstil',
  'Ada Kırtasiye',
  'Mavi Ev Gereçleri',
  'Defne Kozmetik',
  'Kuzey Elektronik',
  'Lodos Spor',
  'Çınar Kitap',
  'Papatya Bebek',
  'Usta Yedek Parça',
  'Zeytin Gurme',
]
const STREETS = [
  'Cumhuriyet Cad.',
  'Atatürk Bulvarı',
  'Lale Sok.',
  'İstasyon Cad.',
  'Çamlık Sok.',
  'Gül Sok.',
]
const NEIGHBORHOODS = ['Yeni Mah.', 'Bahçelievler Mah.', 'Merkez Mah.', 'Fatih Mah.', 'Barış Mah.']

function pickBranch(branches: readonly Branch[], random: Random): Branch {
  let rest = random.next() * branchWeights.reduce((sum, weight) => sum + weight, 0)
  const index = branchWeights.findIndex((weight) => (rest -= weight) < 0)
  return branches[Math.max(0, index)] as Branch
}

function pickSender(random: Random): Party {
  if (random.next() >= COMPANY_RATE) {
    const { name, phone } = personAt(random.int(0, PERSON_COUNT - 1))
    return { name, phone }
  }
  const index = random.int(0, COMPANIES.length - 1)
  return { name: COMPANIES[index] as string, phone: `+90 850 000 00 ${10 + index}` }
}

/** Kabulden teslime bütün yolculuk; henüz olmamış hareketler sonradan ayıklanır. */
function createJourney(
  accepted: dayjs.Dayjs,
  { fromId, toId, service }: Pick<ShipmentDraft, 'fromId' | 'toId' | 'service'>,
  couriers: readonly Courier[],
  random: Random,
): ShipmentEvent[] {
  const at = (day: dayjs.Dayjs, fromHour: number, toHour: number) =>
    day.hour(random.int(fromHour, toHour)).minute(random.int(0, 59)).toISOString()
  const events: ShipmentEvent[] = [{ status: 'accepted', at: accepted.toISOString() }]

  let day = accepted.add(1, 'day')
  if (fromId !== toId) {
    const isSlow = service === 'standard' && random.next() < SLOW_RATE
    const delay = random.next() < DELAY_RATE ? random.int(1, 3) : 0
    day = day.add(Number(isSlow) + delay, 'day')
    events.push({ status: 'inTransit', at: at(accepted, 19, 21) })
    if (service === 'standard' && random.next() < AFTERNOON_RATE) {
      events.push({ status: 'atBranch', at: at(day, 13, 16) })
      day = day.add(1, 'day')
    } else {
      events.push({ status: 'atBranch', at: at(day, 6, 7) })
    }
  }
  const courierId = random.pick(couriers).id
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    events.push({ status: 'outForDelivery', at: at(day, 8, 9), courierId })
    const failRate = attempt === 1 ? FIRST_FAIL_RATE : NEXT_FAIL_RATE
    if (random.next() >= failRate) {
      return [...events, { status: 'delivered', at: at(day, 10, 18) }]
    }
    events.push({ status: 'undelivered', at: at(day, 10, 18), reason: random.pick(FAIL_REASONS) })
    day = day.add(1, 'day')
  }
  return [...events, { status: 'returned', at: at(day, 8, 9) }]
}

/** Son 38 günün gönderileri, yeniden eskiye. Hareketler şu ana kadar işlenmiştir. */
export function createShipments(
  branches: readonly Branch[],
  couriers: readonly Courier[],
): Shipment[] {
  const random = createRandom(SEED)
  const now = dayjs()
  const times = Array.from({ length: DAYS }, (_, i) => {
    const day = now.startOf('day').subtract(DAYS - 1 - i, 'day')
    const [min, max] = day.day() === 0 ? SUNDAY_COUNT : WEEKDAY_COUNT
    return Array.from({ length: random.int(min, max) }, () =>
      day.hour(random.int(9, 18)).minute(random.int(0, 59)),
    ).sort((a, b) => a.valueOf() - b.valueOf())
  }).flat()

  return times
    .map((accepted, i) => {
      const [from, to] = [pickBranch(branches, random), pickBranch(branches, random)]
      const recipient = personAt(random.int(0, PERSON_COUNT - 1))
      const draft: ShipmentDraft = {
        sender: pickSender(random),
        recipient: {
          name: recipient.name,
          phone: recipient.phone,
          address: `${random.pick(NEIGHBORHOODS)} ${random.pick(STREETS)} No: ${random.int(1, 120)}/${random.int(1, 16)}`,
        },
        fromId: from.id,
        toId: to.id,
        service: random.next() < EXPRESS_RATE ? 'express' : 'standard',
        payer: random.next() < 0.8 ? 'sender' : 'recipient',
        weight: Math.max(0.5, Math.round(random.next() ** 2 * 40) / 2),
      }
      const local = couriers.filter(({ branchId }) => branchId === to.id)
      return {
        ...draft,
        no: String(FIRST_NO + i * NO_STEP),
        price: priceOf(draft, from.plate === to.plate),
        promisedAt: promiseOf(accepted.toISOString(), draft.service),
        events: createJourney(accepted, draft, local, random).filter(
          ({ at }) => at <= now.toISOString(),
        ),
      }
    })
    .filter(({ events }) => events.length)
    .reverse()
}
