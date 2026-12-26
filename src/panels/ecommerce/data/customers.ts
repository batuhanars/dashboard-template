import { personAt } from '@/lib/mocks/people'
import type { Random } from '@/lib/mocks/random'
import { turkeyProvinces } from '@/lib/turkey-provinces'
import type { Customer } from '../orders'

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

export function createCustomers(count: number, random: Random): Customer[] {
  const provinces = turkeyProvinces.flatMap(({ plate }) =>
    Array.from({ length: PROVINCE_WEIGHTS[plate] ?? 1 }, () => plate),
  )
  return Array.from({ length: count }, (_, i) => ({
    id: `customer-${i + 1}`,
    ...personAt(i),
    province: random.pick(provinces),
    address: `${random.pick(STREETS)} No: ${random.int(1, 90)}`,
  }))
}
