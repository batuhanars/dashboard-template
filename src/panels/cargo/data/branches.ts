import { personAt } from '@/lib/mocks/people'
import { provinceName } from '@/lib/turkey-provinces'
import type { Branch, Courier } from '../branches'

const FIRST_COURIER = 300

/** Plaka, ilçe, gönderi payı ve kurye sayısı */
// prettier-ignore
const BRANCHES: [plate: number, district: string, weight: number, couriers: number][] = [
  [34, 'Kadıköy', 14, 4], [34, 'Şişli', 12, 4], [34, 'Bağcılar', 11, 3],
  [6, 'Çankaya', 11, 3], [6, 'Ostim', 6, 2], [35, 'Bornova', 10, 3],
  [16, 'Nilüfer', 7, 2], [7, 'Muratpaşa', 7, 2], [1, 'Seyhan', 5, 2],
  [42, 'Selçuklu', 4, 2], [27, 'Şehitkamil', 5, 2], [41, 'Gebze', 5, 2],
  [33, 'Yenişehir', 3, 1], [38, 'Melikgazi', 3, 1], [55, 'İlkadım', 3, 1],
  [61, 'Ortahisar', 2, 1], [26, 'Tepebaşı', 3, 1], [21, 'Kayapınar', 3, 1],
  [20, 'Pamukkale', 3, 1], [25, 'Yakutiye', 2, 1], [65, 'İpekyolu', 1, 1],
  [44, 'Battalgazi', 2, 1],
]

/** Şubelerin gönderi payı; sıra `createBranches` ile aynıdır. */
export const branchWeights = BRANCHES.map(([, , weight]) => weight)

export const createBranches = (): Branch[] =>
  BRANCHES.map(([plate, district], i) => ({
    id: `branch-${i + 1}`,
    name: `${provinceName(plate)} ${district}`,
    plate,
  }))

export const createCouriers = (branches: readonly Branch[]): Courier[] =>
  branches
    .flatMap(({ id }, i) => Array.from({ length: BRANCHES[i]?.[3] ?? 0 }, () => id))
    .map((branchId, i) => {
      const { name, phone } = personAt(FIRST_COURIER + i)
      return { id: `courier-${i + 1}`, name, phone, branchId }
    })
