import dayjs from 'dayjs'
import { personAt } from '@/lib/mocks/people'
import { createRandom, type Random } from '@/lib/mocks/random'
import { ADULT_AGE, type Allergy, type BloodType, type Condition, type Patient } from '../patients'
import { HISTORY_DAYS } from './visits'

const SEED = 53
const PATIENT_COUNT = 320
/** Örnek dönem başlamadan önce kayıtlı olanlar; kalanlar döneme yayılır. */
const FOUNDING_COUNT = 210
const CHILD_RATE = 0.2
const DATE_KEY = 'YYYY-MM-DD'

/** Toplumdaki sıklığa yakın dağılım */
// prettier-ignore
const BLOOD_POOL: BloodType[] = [
  'A+', 'A+', 'A+', 'A+', '0+', '0+', '0+', 'B+', 'B+', 'AB+', 'A-', '0-', 'B-', 'AB-',
]
const CONDITION_RATES: { id: Condition; rate: number; fromAge: number }[] = [
  { id: 'hypertension', rate: 0.32, fromAge: 45 },
  { id: 'diabetes', rate: 0.2, fromAge: 40 },
  { id: 'cholesterol', rate: 0.22, fromAge: 40 },
  { id: 'thyroid', rate: 0.09, fromAge: 25 },
  { id: 'asthma', rate: 0.07, fromAge: 5 },
]
const ALLERGY_RATES: { id: Allergy; rate: number }[] = [
  { id: 'penicillin', rate: 0.08 },
  { id: 'painkiller', rate: 0.04 },
  { id: 'sulfa', rate: 0.03 },
  { id: 'pollen', rate: 0.06 },
  { id: 'peanut', rate: 0.03 },
]

function createPatient(index: number, random: Random, today: dayjs.Dayjs): Patient {
  const age = random.next() < CHILD_RATE ? random.int(1, ADULT_AGE - 2) : random.int(20, 82)
  const daysAgo =
    index < FOUNDING_COUNT ? HISTORY_DAYS + random.int(1, 900) : random.int(0, HISTORY_DAYS - 1)
  const roll = <T extends { rate: number }>(items: T[]) =>
    items.filter(({ rate }) => random.next() < rate)
  return {
    ...personAt(index),
    id: `patient-${index + 1}`,
    birthDate: today.subtract(age, 'year').subtract(random.int(0, 360), 'day').format(DATE_KEY),
    // Örnek adlar sırayla kadın ve erkek adıdır
    sex: index % 2 ? 'male' : 'female',
    bloodType: random.pick(BLOOD_POOL),
    allergies: roll(ALLERGY_RATES).map(({ id }) => id),
    conditions: roll(CONDITION_RATES)
      .filter(({ fromAge }) => age >= fromAge)
      .map(({ id }) => id),
    registeredAt: today.subtract(daysAgo, 'day').format(DATE_KEY),
  }
}

export function createPatients(now = new Date()): Patient[] {
  const random = createRandom(SEED)
  const today = dayjs(now).startOf('day')
  return Array.from({ length: PATIENT_COUNT }, (_, i) => createPatient(i, random, today))
}
