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
/** Her beş danışandan biri bir süre sonra gelmeyi bırakır. */
const LEAVING_EVERY = 5
const MIN_STAY_DAYS = 30
const MAX_EXTRA_STAY_DAYS = 90
const INTRO = 'intro'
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
  check: 1, physio: 4, manual: 2, therapy: 4, nutrition: 3,
}

export const createClients = (): Client[] =>
  Array.from({ length: CLIENT_COUNT }, (_, i) => ({
    id: `client-${i + 1}`,
    ...personAt(FIRST_PERSON + i),
  }))

/** Örnek adlar 20'de bir tekrarlanır; kaydırmak aynı adları tek uzmanda toplamaz. */
const NAME_CYCLE = 20
const spread = (index: number) => index + Math.floor(index / NAME_CYCLE)

/** Danışanın ilk ve son geldiği günler, bugüne göre. Sıra numarasından türer. */
function stayOf(index: number) {
  const progress = (index - FOUNDING_CLIENTS) / (CLIENT_COUNT - FOUNDING_CLIENTS)
  const joined = index < FOUNDING_CLIENTS ? -Infinity : -PAST_DAYS * (1 - progress ** (1 / 1.15))
  const leaves = spread(index) % LEAVING_EVERY === 0
  const stay = MIN_STAY_DAYS + ((index * 13) % MAX_EXTRA_STAY_DAYS)
  return { joined, left: leaves ? Math.max(joined, -PAST_DAYS) + stay : Infinity }
}

/** Uzmanın o gün görüştüğü danışanlar; herkesin tek bir uzmanı vardır. */
const clientsOf = (specialistIndex: number, dayOffset: number, clients: Client[]): Client[] =>
  clients.filter((_, index) => {
    const { joined, left } = stayOf(index)
    return (
      spread(index) % specialists.length === specialistIndex &&
      joined <= dayOffset &&
      dayOffset < left
    )
  })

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
  /** Daha önce gelmiş olanlar; ilk kez gelenle ön görüşme yapılır. */
  known: Set<string>,
  now: Date,
  random: Random,
): Omit<Appointment, 'id'>[] {
  const choices = services
    .filter(({ id }) => id !== INTRO && specialist.serviceIds.includes(id))
    .flatMap((service) => Array.from({ length: POPULAR[service.id] ?? 1 }, () => service))
  const intro = services.find(({ id }) => id === INTRO)
  const day: Omit<Appointment, 'id'>[] = []
  // Bir kişi günde bir kez gelir
  const busy = new Set<string>()

  let minute = OPENING_HOUR * 60
  while (minute < CLOSING_HOUR * 60) {
    const client = pickClient(clients, busy, random)
    const regular = random.pick(choices)
    const service = known.has(client.id) ? regular : (intro ?? regular)
    const isBooked = random.next() < load && minute + service.minutes <= CLOSING_HOUR * 60
    const slot = { date, start: toTime(minute), end: toTime(minute + service.minutes) }
    const status = statusOf(slot, now, random)
    if (isBooked) {
      busy.add(client.id)
      if (status !== 'cancelled') known.add(client.id)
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
  const known = new Set(clients.slice(0, FOUNDING_CLIENTS).map(({ id }) => id))

  return Array.from({ length: PAST_DAYS + FUTURE_DAYS + 1 }, (_, i) => i - PAST_DAYS)
    .flatMap((offset) => {
      const date = today.add(offset, 'day').format('YYYY-MM-DD')
      // Geçmişte yavaş bir büyüme, ileride giderek boşalan takvim
      const load =
        offset > 0
          ? BASE_LOAD * (1 - offset / (FUTURE_DAYS * 1.15))
          : BASE_LOAD * (1 + offset / (PAST_DAYS * 2.5))
      return specialists.flatMap((specialist, index) =>
        isDayOff(specialist, date)
          ? []
          : createDay(
              specialist,
              date,
              load,
              clientsOf(index, offset, clients),
              known,
              now,
              random,
            ),
      )
    })
    .map((appointment, i) => ({ ...appointment, id: `appointment-${i + 1}` }))
}
