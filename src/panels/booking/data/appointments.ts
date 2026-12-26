import dayjs from 'dayjs'
import { eventEnd, eventStart, toTime, type TimeSlot } from '@/lib/calendar'
import { personAt } from '@/lib/mocks/people'
import { createRandom, type Random } from '@/lib/mocks/random'
import type { Appointment, AppointmentStatus, Client, Specialist } from '../appointments'
import { CLOSING_HOUR, OPENING_HOUR, SLOT_MINUTES, isDayOff } from '../schedule'
import { services, specialists } from './catalog'

const SEED = 7
const PAST_DAYS = 180
const FUTURE_DAYS = 28
const CLIENT_COUNT = 260
/** İlk günden beri gelenler; kalanlar altı ay içinde katılır. */
const FOUNDING_CLIENTS = 70
/** Adı tekrarlanmayan 400 kişilik listenin sonu: e-ticaret müşterileriyle az çakışır. */
const FIRST_PERSON = 400 - CLIENT_COUNT
const CANCEL_RATE = 0.05
const NO_SHOW_RATE = 0.05
const PENDING_RATE = 0.12
/** Yakın günlerin doluluğu; ileri günler seyrelir. */
const BASE_LOAD = 0.62

/** Hizmetin yarım saatlik boşluk başına seçilme ağırlığı: kısa görüşmeler daha seyrek. */
// prettier-ignore
const POPULAR: Record<string, number> = {
  intro: 1, check: 1, physio: 4, manual: 2, therapy: 4, nutrition: 3,
}

export const createClients = (): Client[] =>
  Array.from({ length: CLIENT_COUNT }, (_, i) => ({
    id: `client-${i + 1}`,
    ...personAt(FIRST_PERSON + i),
  }))

/** O güne kadar kayıt olmuş danışanlar. */
function joinedBy(dayOffset: number, clients: Client[]): Client[] {
  const progress = Math.min(1, (dayOffset + PAST_DAYS) / PAST_DAYS)
  const count =
    FOUNDING_CLIENTS + Math.round((clients.length - FOUNDING_CLIENTS) * progress ** 1.15)
  return clients.slice(0, count)
}

function statusOf(slot: TimeSlot, now: Date, random: Random): AppointmentStatus {
  const chance = random.next()
  if (chance < CANCEL_RATE) return 'cancelled'
  if (eventEnd(slot) <= now) return chance < CANCEL_RATE + NO_SHOW_RATE ? 'noShow' : 'done'
  // Başlamış görüşme çoktan onaylanmıştır
  const canWait = eventStart(slot) > now
  return canWait && chance < CANCEL_RATE + PENDING_RATE ? 'pending' : 'confirmed'
}

/** Son katılanlar biraz daha sık gelir; seçilen kişi o gün doluysa sıradaki alınır. */
function pickClient(clients: Client[], busy: ReadonlySet<string>, random: Random): Client {
  const start = Math.floor((1 - random.next() ** 1.3) * clients.length)
  const order = [...clients.slice(start), ...clients.slice(0, start)]
  return order.find(({ id }) => !busy.has(id)) ?? (order[0] as Client)
}

/** Uzmanın gününü sabahtan akşama, aralarda boşluk bırakarak doldurur. */
function createDay(
  specialist: Specialist,
  date: string,
  load: number,
  clients: Client[],
  /** O gün başka randevusu olanlar; bir kişi günde bir kez gelir. */
  busy: Set<string>,
  now: Date,
  random: Random,
): Omit<Appointment, 'id'>[] {
  const choices = services
    .filter(({ id }) => specialist.serviceIds.includes(id))
    .flatMap((service) => Array.from({ length: POPULAR[service.id] ?? 1 }, () => service))
  const day: Omit<Appointment, 'id'>[] = []

  let minute = OPENING_HOUR * 60
  while (minute < CLOSING_HOUR * 60) {
    const service = random.pick(choices)
    const isBooked = random.next() < load && minute + service.minutes <= CLOSING_HOUR * 60
    // Her adım aynı sayıda rastgele değer tüketir: saat ilerledikçe diğer kayıtlar değişmez
    const client = pickClient(clients, busy, random)
    const slot = { date, start: toTime(minute), end: toTime(minute + service.minutes) }
    const status = statusOf(slot, now, random)
    if (isBooked) {
      busy.add(client.id)
      day.push({
        ...slot,
        client,
        serviceId: service.id,
        specialistId: specialist.id,
        price: service.price,
        status,
        note: '',
      })
    }
    minute += isBooked ? service.minutes : SLOT_MINUTES
  }
  return day
}

/** Son altı ay ve önümüzdeki dört hafta; günler sayfanın açıldığı güne göre hesaplanır. */
export function createAppointments(clients: Client[], now = new Date()): Appointment[] {
  const random = createRandom(SEED)
  const today = dayjs(now).startOf('day')

  return Array.from({ length: PAST_DAYS + FUTURE_DAYS + 1 }, (_, i) => i - PAST_DAYS)
    .flatMap((offset) => {
      const date = today.add(offset, 'day').format('YYYY-MM-DD')
      const joined = joinedBy(offset, clients)
      const busy = new Set<string>()
      // Geçmişte yavaş bir büyüme, ileride giderek boşalan takvim
      const load =
        offset > 0
          ? BASE_LOAD * (1 - offset / (FUTURE_DAYS * 1.15))
          : BASE_LOAD * (1 + offset / (PAST_DAYS * 2.5))
      return specialists
        .filter((specialist) => !isDayOff(specialist, date))
        .flatMap((specialist) => createDay(specialist, date, load, joined, busy, now, random))
    })
    .map((appointment, i) => ({ ...appointment, id: `appointment-${i + 1}` }))
}
