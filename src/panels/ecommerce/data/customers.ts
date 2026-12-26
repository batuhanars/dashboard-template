import { foldText } from '@/lib/search'
import { turkeyProvinces } from '@/lib/turkey-provinces'
import type { Customer } from '../orders'
import type { Random } from './random'

// prettier-ignore
const FIRST_NAMES = [
  'Elif', 'Mert', 'Zeynep', 'Can', 'Selin', 'Emre', 'Derya', 'Kerem', 'Lara', 'Burak',
  'Ece', 'Onur', 'Melis', 'Tolga', 'Gizem', 'Kaan', 'İrem', 'Barış', 'Seda', 'Umut',
]
// prettier-ignore
const LAST_NAMES = [
  'Demir', 'Yıldız', 'Kaya', 'Öztürk', 'Aksoy', 'Koç', 'Doğan', 'Şahin', 'Arslan', 'Çelik',
  'Aydın', 'Polat', 'Erdem', 'Güneş', 'Kurt', 'Özkan', 'Tekin', 'Acar', 'Bulut', 'Kılıç',
]
const STREETS = ['Çınar Sokak', 'Atatürk Caddesi', 'Lale Sokak', 'Sahil Caddesi', 'Okul Sokak']
/** Plaka → ağırlık; listede olmayan iller 1 sayılır. */
const PROVINCE_WEIGHTS: Record<number, number> = {
  34: 60,
  6: 24,
  35: 18,
  16: 11,
  7: 11,
  1: 8,
  41: 7,
  42: 7,
  27: 6,
  55: 5,
  61: 4,
  26: 4,
}

const pad = (value: number, length: number) => String(value).padStart(length, '0')

export function createCustomers(count: number, random: Random): Customer[] {
  const provinces = turkeyProvinces.flatMap(({ plate }) =>
    Array.from({ length: PROVINCE_WEIGHTS[plate] ?? 1 }, () => plate),
  )
  return Array.from({ length: count }, (_, i) => {
    const first = FIRST_NAMES[i % FIRST_NAMES.length] ?? ''
    // 7 ile adımlamak ad ve soyad çiftlerinin 400 kişiye kadar tekrarlanmasını önler
    const last = LAST_NAMES[(i * 7 + Math.floor(i / FIRST_NAMES.length)) % LAST_NAMES.length] ?? ''
    return {
      id: `customer-${i + 1}`,
      name: `${first} ${last}`,
      email: `${foldText(first)}.${foldText(last)}@example.com`,
      phone: `+90 555 000 ${pad(Math.floor(i / 100), 2)} ${pad(i % 100, 2)}`,
      province: random.pick(provinces),
      address: `${random.pick(STREETS)} No: ${random.int(1, 90)}`,
    }
  })
}
