import dayjs from 'dayjs'
import { createRandom, type Random } from '@/lib/mocks/random'
import { COMPLAINTS, type Complaint, type Doctor } from '../clinic'
import { ADULT_AGE, ageOf, type Patient } from '../patients'
import type { FlowStage, Visit, Vitals } from '../visits'
import { doctors } from './catalog'

const SEED = 61
export const HISTORY_DAYS = 120
const DATE_KEY = 'YYYY-MM-DD'
const SUNDAY = 0
const SATURDAY = 6
/** Kabul saatleri, gün başından dakika */
const OPENING = 8 * 60 + 30
const CLOSING = 17 * 60
const LEFT_RATE = 0.03
const PRIORITY_RATE = 0.06

const NOTES: Record<Complaint, string> = {
  fatigue: 'Kan değerleri istendi, uyku düzeni konuşuldu.',
  fever: 'Boğaz kızarık. Bol sıvı ve istirahat önerildi.',
  stomach: 'Yemek sonrası yanma. Beslenme önerileri verildi.',
  checkup: 'Yıllık kontrol yapıldı, ek şikâyet yok.',
  palpitation: 'EKG çekildi, ritim düzenli.',
  chestPain: 'Eforla artmıyor. Kontrol için tekrar çağrıldı.',
  pressure: 'Evde günlük ölçüm ve tuz kısıtlaması önerildi.',
  heartControl: 'İlaca devam. Üç ay sonra kontrol.',
  cough: 'Akciğer sesleri doğal. Bir hafta sonra kontrol.',
  childFever: 'Ateş takibi anlatıldı, genel durumu iyi.',
  growth: 'Boy ve kilo yaşına uygun.',
  vaccine: 'Aşı yapıldı, aile bilgilendirildi.',
  blurry: 'Görme muayenesi yapıldı, numara değişmiş.',
  redness: 'Damla başlandı, ekran süresi azaltılacak.',
  eyePressure: 'Göz tansiyonu sınırda, altı ay sonra kontrol.',
  glasses: 'Gözlük reçetesi yenilendi.',
}

/** Şu anda poliklinikte olanlar; süreler kaç dakika önce olduğudur. */
const LIVE: { doctorId: string; stage: FlowStage; came: number; called?: number; since: number }[] =
  [
    { doctorId: 'hakan', stage: 'done', came: 86, called: 72, since: 55 },
    { doctorId: 'cem', stage: 'done', came: 78, called: 62, since: 44 },
    { doctorId: 'aylin', stage: 'done', came: 77, called: 64, since: 48 },
    { doctorId: 'nilufer', stage: 'lab', came: 74, called: 58, since: 48 },
    { doctorId: 'aylin', stage: 'lab', came: 66, called: 47, since: 31 },
    { doctorId: 'hakan', stage: 'lab', came: 58, called: 45, since: 18 },
    { doctorId: 'esra', stage: 'exam', came: 44, called: 27, since: 27 },
    { doctorId: 'nilufer', stage: 'exam', came: 33, called: 12, since: 12 },
    { doctorId: 'esra', stage: 'waiting', came: 31, since: 31 },
    { doctorId: 'aylin', stage: 'exam', came: 24, called: 9, since: 9 },
    { doctorId: 'cem', stage: 'exam', came: 21, called: 7, since: 7 },
    { doctorId: 'aylin', stage: 'waiting', came: 17, since: 17 },
    { doctorId: 'cem', stage: 'waiting', came: 9, since: 9 },
    { doctorId: 'nilufer', stage: 'waiting', came: 6, since: 6 },
    { doctorId: 'esra', stage: 'waiting', came: 3, since: 3 },
  ]
/** Canlı listede öncelikli görünen hastanın sırası */
const LIVE_PRIORITY_INDEX = 12

/** Tedavi ilerledikçe (`progress` 0 → 1) kronik hastanın değerleri normale yaklaşır. */
export function measure(patient: Patient, age: number, progress: number, random: Random): Vitals {
  const around = (value: number, spread: number) => value + random.int(-spread, spread)
  const has = (id: Patient['conditions'][number]) => patient.conditions.includes(id)
  const [systolic, diastolic] = has('hypertension')
    ? [156 - progress * 20, 97 - progress * 12]
    : age < ADULT_AGE
      ? [102, 65]
      : [119, 76]
  return {
    systolic: Math.round(around(systolic, 5)),
    diastolic: Math.round(around(diastolic, 3)),
    pulse: around(age < ADULT_AGE ? 94 : 74, 7),
    glucose: Math.round(around(has('diabetes') ? 172 - progress * 38 : 90, 8)),
  }
}

/** Çocuklar çoğunlukla çocuk doktoruna, tansiyon hastaları kardiyolojiye gider. */
function pickDoctor(patient: Patient, age: number, random: Random): string {
  if (age < ADULT_AGE) return random.next() < 0.88 ? 'cem' : 'esra'
  const roll = random.next()
  if (roll < (patient.conditions.includes('hypertension') ? 0.5 : 0.15)) return 'aylin'
  if (roll > 0.82) return 'esra'
  // Hasta hep aynı dahiliye doktorunu görür
  return Number(patient.id.split('-')[1]) % 3 ? 'nilufer' : 'hakan'
}

const complaintFor = (doctorId: string, random: Random): Complaint =>
  random.pick(COMPLAINTS[(doctors.find(({ id }) => id === doctorId) as Doctor).branch])

/** Bir günün geliş dakikaları, erkenden geçe. */
function arrivalsOf(day: dayjs.Dayjs, random: Random): number[] {
  const count = day.day() === SATURDAY ? random.int(10, 13) : random.int(20, 27)
  return Array.from({ length: count }, () => random.int(OPENING, CLOSING)).sort((a, b) => a - b)
}

interface Context {
  patients: readonly Patient[]
  random: Random
  today: dayjs.Dayjs
}

function createPastVisit(
  { random, today }: Context,
  patient: Patient,
  arrived: dayjs.Dayjs,
  no: number,
): Visit {
  const day = arrived.format(DATE_KEY)
  const age = ageOf(patient.birthDate, day)
  const doctorId = pickDoctor(patient, age, random)
  const complaint = complaintFor(doctorId, random)
  const hasLeft = random.next() < LEFT_RATE
  const called = arrived.add(random.int(4, 26), 'minute')
  const done = called.add(random.int(8, 24), 'minute')
  const progress = 1 - today.diff(arrived, 'day') / HISTORY_DAYS
  return {
    id: `visit-${day}-${no}`,
    day,
    no,
    patientId: patient.id,
    doctorId,
    complaint,
    priority: random.next() < PRIORITY_RATE,
    status: hasLeft ? 'left' : 'done',
    arrivedAt: arrived.toISOString(),
    stageAt: (hasLeft ? called : done).toISOString(),
    calledAt: hasLeft ? null : called.toISOString(),
    doneAt: hasLeft ? null : done.toISOString(),
    vitals: measure(patient, age, progress, random),
    note: hasLeft ? '' : NOTES[complaint],
  }
}

/** Seçilen hasta `used` kümesine eklenir: aynı gün ikinci kez gelmez. */
function pickPatient(pool: readonly Patient[], used: Set<string>, random: Random): Patient {
  const free = pool.filter(({ id }) => !used.has(id))
  // Kronik hastalar daha sık gelir
  const candidates = [random.pick(free), random.pick(free)]
  const patient = candidates.find(({ conditions }) => conditions.length) ?? candidates[0]!
  used.add(patient.id)
  return patient
}

function createHistory(context: Context): Visit[] {
  const { patients, random, today } = context
  return Array.from({ length: HISTORY_DAYS }, (_, i) => today.subtract(HISTORY_DAYS - i, 'day'))
    .filter((day) => day.day() !== SUNDAY)
    .flatMap((day) => {
      const key = day.format(DATE_KEY)
      const pool = patients.filter(({ registeredAt }) => registeredAt <= key)
      const used = new Set<string>()
      return arrivalsOf(day, random).map((minute, i) =>
        createPastVisit(context, pickPatient(pool, used, random), day.add(minute, 'minute'), i + 1),
      )
    })
}

/** Bugün bitenler ve şu anda poliklinikte olanlar. */
function createToday(context: Context, now: dayjs.Dayjs): Visit[] {
  const { patients, random, today } = context
  const used = new Set<string>()
  const isChild = ({ birthDate }: Patient) => ageOf(birthDate, today.format(DATE_KEY)) < ADULT_AGE
  const children = patients.filter(isChild)
  const adults = patients.filter((patient) => !isChild(patient))
  const at = (minutes: number) => now.subtract(minutes, 'minute').toISOString()

  const live = LIVE.map(({ doctorId, stage, came, called, since }, i): Omit<Visit, 'no'> => {
    const patient = pickPatient(doctorId === 'cem' ? children : adults, used, random)
    const complaint = complaintFor(doctorId, random)
    const age = ageOf(patient.birthDate, today.format(DATE_KEY))
    return {
      id: `visit-live-${i + 1}`,
      day: today.format(DATE_KEY),
      patientId: patient.id,
      doctorId,
      complaint,
      priority: i === LIVE_PRIORITY_INDEX,
      status: stage,
      arrivedAt: at(came),
      stageAt: at(since),
      calledAt: called === undefined ? null : at(called),
      doneAt: stage === 'done' ? at(since) : null,
      vitals: measure(patient, age, 1, random),
      note: stage === 'done' ? NOTES[complaint] : '',
    }
  })
  const liveStart = now.subtract(LIVE[0]?.came ?? 0, 'minute')
  const earlier = arrivalsOf(today, random)
    .map((minute) => today.add(minute, 'minute'))
    // Canlı liste günün geri kalanını doldurur: toplam, olağan bir güne yakın kalır
    .filter((_, i) => i % 2 === 0)
    // Canlı liste başlamadan muayenesi bitmiş olanlar
    .filter((time) => time.isBefore(liveStart.subtract(1, 'hour')))
    .map((time, i) => createPastVisit(context, pickPatient(patients, used, random), time, i + 1))
  const numbered = live.map((visit, i) => ({ ...visit, no: earlier.length + i + 1 }))
  // Öncelikli hasta sırada en öndedir
  return [
    ...earlier,
    ...numbered.filter(({ priority }) => priority),
    ...numbered.filter(({ priority }) => !priority),
  ]
}

/** Geliş sırasıyla; panodaki sıra da budur. */
export function createVisits(patients: readonly Patient[], now = new Date()): Visit[] {
  const context = { patients, random: createRandom(SEED), today: dayjs(now).startOf('day') }
  return [...createHistory(context), ...createToday(context, dayjs(now))]
}
